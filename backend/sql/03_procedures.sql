-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 03_procedures.sql: Stored Procedures & Functions for Core Business Logic
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 5.1 Procedure: Atomic FEFO Transfusion Booking with SKIP LOCKED
-- ------------------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_book_transfusion(
    p_patient_id INT,
    p_staff_id INT,
    INOUT p_transfusion_id BIGINT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_patient_bt VARCHAR(3);
    v_donation_id INT;
    v_fraction_no SMALLINT;
BEGIN
    -- Retrieve patient's blood type
    SELECT blood_type INTO v_patient_bt 
    FROM patient 
    WHERE patient_id = p_patient_id;

    IF v_patient_bt IS NULL THEN
        RAISE EXCEPTION 'Patient % not found', p_patient_id;
    END IF;
    
    -- FEFO: First Expiry First Out with row lock to prevent race conditions
    SELECT bu.donation_id, bu.fraction_no 
    INTO v_donation_id, v_fraction_no
    FROM blood_unit bu
    JOIN blood_type_compat btc 
      ON btc.recipient_type = v_patient_bt 
     AND btc.donor_type = bu.blood_type 
     AND btc.can_receive = TRUE
    WHERE bu.status = 'available'
      AND bu.expiry_date > NOW()
    ORDER BY bu.expiry_date ASC
    LIMIT 1
    FOR UPDATE OF bu SKIP LOCKED;
    
    IF v_donation_id IS NULL THEN
        RAISE EXCEPTION 'No compatible blood unit available for patient % (type %)', p_patient_id, v_patient_bt;
    END IF;
    
    -- Inserting into transfusion automatically executes triggers:
    -- 1) trg_validate_transfusion (checks status/expiry, marks unit 'transfused')
    -- 2) trg_check_blood_compatibility (re-verifies ABO/Rh compatibility)
    -- 3) trg_audit_transfusion (records audit log)
    INSERT INTO transfusion (
        blood_unit_donation_id, 
        blood_unit_fraction_no, 
        patient_id, 
        staff_id, 
        volume_transfused,
        transfusion_time
    )
    VALUES (
        v_donation_id, 
        v_fraction_no, 
        p_patient_id, 
        p_staff_id, 
        450,
        NOW()
    )
    RETURNING transfusion_id INTO p_transfusion_id;
END;
$$;

-- ------------------------------------------------------------------------------
-- 5.2 Function: fn_find_exchange_cycles(max_cycle_size)
-- Core Algorithm: Roth & Shapley Kidney Paired Exchange via Recursive CTE
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_find_exchange_cycles(p_max_size INT DEFAULT 4)
RETURNS TABLE(cycle_path INT[], cycle_length INT, total_urgency INT)
LANGUAGE plpgsql AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE cyc(start_pair, current_pair, path, depth, total_urgency) AS (
        -- Base Case: Start from any active pair
        SELECT 
            pd.pair_id, 
            pd.pair_id, 
            ARRAY[pd.pair_id], 
            1, 
            (SELECT p.urgency_level::INT FROM patient p WHERE p.patient_id = pd.patient_id)
        FROM paired_donation pd
        WHERE pd.is_active = TRUE
        
        UNION ALL
        
        -- Recursive Step: Find compatible next pair (donor_cur -> patient_next)
        SELECT 
            c.start_pair, 
            pd_next.pair_id, 
            c.path || pd_next.pair_id, 
            c.depth + 1,
            (c.total_urgency + (SELECT p.urgency_level::INT FROM patient p WHERE p.patient_id = pd_next.patient_id))::INT
        FROM cyc c
        JOIN paired_donation pd_cur ON pd_cur.pair_id = c.current_pair
        JOIN donor d_cur ON d_cur.donor_id = pd_cur.donor_id
        JOIN paired_donation pd_next ON pd_next.is_active = TRUE
            AND pd_next.pair_id <> ALL(c.path)
            AND pd_next.pair_id > c.start_pair  -- Symmetry breaking: ensure start_pair is minimum
        JOIN patient p_next ON p_next.patient_id = pd_next.patient_id
        WHERE c.depth < p_max_size
          AND EXISTS (
              SELECT 1 FROM blood_type_compat btc
              WHERE btc.recipient_type = p_next.blood_type
                AND btc.donor_type = d_cur.blood_type
                AND btc.can_receive = TRUE
          )
          AND EXISTS (
              SELECT 1 FROM hla_compat hc
              WHERE hc.recipient_hla_pattern = p_next.hla_profile
                AND hc.donor_hla_pattern = d_cur.hla_profile
                AND hc.can_transplant = TRUE
          )
    )
    -- Closing Step: Last pair in path must be compatible to donate back to start_pair
    SELECT 
        c.path, 
        c.depth, 
        c.total_urgency
    FROM cyc c
    JOIN paired_donation pd_last ON pd_last.pair_id = c.current_pair
    JOIN donor d_last ON d_last.donor_id = pd_last.donor_id
    JOIN paired_donation pd_start ON pd_start.pair_id = c.start_pair
    JOIN patient p_start ON p_start.patient_id = pd_start.patient_id
    WHERE c.depth >= 2
      AND EXISTS (
          SELECT 1 FROM blood_type_compat btc
          WHERE btc.recipient_type = p_start.blood_type
            AND btc.donor_type = d_last.blood_type
            AND btc.can_receive = TRUE
      )
      AND EXISTS (
          SELECT 1 FROM hla_compat hc
          WHERE hc.recipient_hla_pattern = p_start.hla_profile
            AND hc.donor_hla_pattern = d_last.hla_profile
            AND hc.can_transplant = TRUE
      );
END;
$$;

-- ------------------------------------------------------------------------------
-- 5.3 Procedure: Materialize Top Candidate Cycles
-- ------------------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_materialize_top_cycles(
    p_max_cycles INT DEFAULT 10, 
    p_max_size INT DEFAULT 4
)
LANGUAGE plpgsql AS $$
DECLARE
    r RECORD;
    v_new_cycle_id INT;
    v_curr_pair_id INT;
    v_idx INT;
BEGIN
    -- Delete previous candidate cycles (leaves active / completed untouched)
    DELETE FROM exchange_cycle WHERE status = 'candidate';
    
    FOR r IN (
        SELECT cycle_path, cycle_length, total_urgency 
        FROM fn_find_exchange_cycles(p_max_size)
        ORDER BY total_urgency DESC, cycle_length ASC
        LIMIT p_max_cycles
    ) LOOP
        INSERT INTO exchange_cycle (cycle_size, total_survival_score, status)
        VALUES (r.cycle_length, r.total_urgency, 'candidate')
        RETURNING cycle_id INTO v_new_cycle_id;
        
        v_idx := 1;
        FOREACH v_curr_pair_id IN ARRAY r.cycle_path LOOP
            INSERT INTO cycle_membership (cycle_id, pair_id, position)
            VALUES (v_new_cycle_id, v_curr_pair_id, v_idx);
            v_idx := v_idx + 1;
        END LOOP;
    END LOOP;
END;
$$;

-- ------------------------------------------------------------------------------
-- 5.4 Procedure: Accept Cycle (Candidate -> Active & Create Allocations)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE PROCEDURE sp_accept_cycle(p_cycle_id INT)
LANGUAGE plpgsql AS $$
DECLARE
    r RECORD;
    v_next_patient_id INT;
    v_cycle_size SMALLINT;
    v_organ_status VARCHAR(15);
BEGIN
    SELECT cycle_size INTO v_cycle_size 
    FROM exchange_cycle 
    WHERE cycle_id = p_cycle_id;

    IF v_cycle_size IS NULL THEN
        RAISE EXCEPTION 'Exchange cycle % not found', p_cycle_id;
    END IF;

    -- Allocate donor's organ from pair i to recipient patient of pair (i+1)
    FOR r IN (
        SELECT cm.pair_id, cm.position, pd.donor_id, d.blood_type, d.hla_profile
        FROM cycle_membership cm
        JOIN paired_donation pd ON pd.pair_id = cm.pair_id
        JOIN donor d ON d.donor_id = pd.donor_id
        WHERE cm.cycle_id = p_cycle_id
        ORDER BY cm.position
    ) LOOP
        -- Next patient in circular sequence (wraparound using modulo arithmetic)
        SELECT pd_next.patient_id INTO v_next_patient_id
        FROM cycle_membership cm_next
        JOIN paired_donation pd_next ON pd_next.pair_id = cm_next.pair_id
        WHERE cm_next.cycle_id = p_cycle_id
          AND cm_next.position = (r.position % v_cycle_size) + 1;
        
        -- Ensure organ record exists for this pair
        INSERT INTO organ (pair_id, organ_no, organ_type, blood_type, hla_profile, status)
        VALUES (r.pair_id, 1, 'kidney', r.blood_type, r.hla_profile, 'available')
        ON CONFLICT (pair_id, organ_no) DO NOTHING;

        -- Create allocation
        INSERT INTO allocation (
            cycle_id, 
            organ_pair_id, 
            organ_no, 
            recipient_patient_id, 
            surgery_status
        )
        VALUES (
            p_cycle_id, 
            r.pair_id, 
            1, 
            v_next_patient_id, 
            'scheduled'
        );
        
        -- Mark organ as allocated
        UPDATE organ 
        SET status = 'allocated' 
        WHERE pair_id = r.pair_id AND organ_no = 1;

        -- Mark paired donation as inactive so it cannot be double-allocated
        UPDATE paired_donation
        SET is_active = FALSE
        WHERE pair_id = r.pair_id;
    END LOOP;
    
    -- Mark cycle as active
    UPDATE exchange_cycle 
    SET status = 'active' 
    WHERE cycle_id = p_cycle_id;
END;
$$;
