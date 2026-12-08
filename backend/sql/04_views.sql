-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 04_views.sql: Materialized Views & Analytical Views
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 6.1 Materialized View: Current Available Stock per Hospital and Blood Type
-- ------------------------------------------------------------------------------
DROP MATERIALIZED VIEW IF EXISTS mv_blood_inventory CASCADE;

CREATE MATERIALIZED VIEW mv_blood_inventory AS
SELECT 
    h.hospital_id, 
    h.name AS hospital_name,
    bu.blood_type,
    COUNT(*)::INT AS units_available,
    MIN(bu.expiry_date) AS earliest_expiry,
    SUM(bu.volume_ml)::INT AS total_volume_ml
FROM blood_unit bu
JOIN donation d ON d.donation_id = bu.donation_id
JOIN hospital h ON h.hospital_id = d.hospital_id
WHERE bu.status = 'available' 
  AND bu.expiry_date > NOW()
GROUP BY h.hospital_id, h.name, bu.blood_type;

CREATE UNIQUE INDEX idx_mv_blood_inventory ON mv_blood_inventory(hospital_id, blood_type);

CREATE OR REPLACE FUNCTION fn_refresh_blood_inventory()
RETURNS VOID LANGUAGE plpgsql AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_blood_inventory;
EXCEPTION WHEN OTHERS THEN
    REFRESH MATERIALIZED VIEW mv_blood_inventory;
END;
$$;

-- ------------------------------------------------------------------------------
-- 6.2 View: Patient Waitlist with Priority Ranking
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_patient_waitlist AS
SELECT 
    p.patient_id, 
    p.full_name, 
    p.blood_type, 
    p.urgency_level,
    p.waiting_since,
    (CURRENT_DATE - p.waiting_since)::INT AS days_waiting,
    p.hospital_id, 
    h.name AS hospital_name,
    ROW_NUMBER() OVER (
        PARTITION BY p.blood_type 
        ORDER BY p.urgency_level DESC, p.waiting_since ASC
    ) AS priority_rank
FROM patient p
JOIN hospital h ON h.hospital_id = p.hospital_id
WHERE p.requires_blood = TRUE;

-- ------------------------------------------------------------------------------
-- 6.3 View: Candidate Exchange Cycles (Human-Readable)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_candidate_cycles AS
SELECT 
    ec.cycle_id, 
    ec.cycle_size, 
    ec.total_survival_score, 
    ec.status,
    ec.created_at,
    ARRAY_AGG(cm.pair_id ORDER BY cm.position) AS pair_ids,
    ARRAY_AGG(pd_patient.full_name ORDER BY cm.position) AS patient_names,
    ARRAY_AGG(pd_donor.full_name ORDER BY cm.position) AS donor_names,
    ARRAY_AGG(pd_patient.blood_type ORDER BY cm.position) AS patient_blood_types,
    ARRAY_AGG(pd_donor.blood_type ORDER BY cm.position) AS donor_blood_types
FROM exchange_cycle ec
JOIN cycle_membership cm ON cm.cycle_id = ec.cycle_id
JOIN paired_donation pd ON pd.pair_id = cm.pair_id
JOIN patient pd_patient ON pd_patient.patient_id = pd.patient_id
JOIN donor pd_donor ON pd_donor.donor_id = pd.donor_id
GROUP BY ec.cycle_id, ec.cycle_size, ec.total_survival_score, ec.status, ec.created_at;

-- ------------------------------------------------------------------------------
-- 6.4 View: Monthly Transfusion Statistics
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_monthly_transfusion_stats AS
SELECT 
    DATE_TRUNC('month', t.transfusion_time) AS month,
    bu.blood_type,
    COUNT(*)::INT AS transfusions,
    COUNT(*) FILTER (WHERE t.reaction)::INT AS reactions,
    SUM(t.volume_transfused)::INT AS total_volume
FROM transfusion t
JOIN blood_unit bu 
  ON bu.donation_id = t.blood_unit_donation_id 
 AND bu.fraction_no = t.blood_unit_fraction_no
GROUP BY DATE_TRUNC('month', t.transfusion_time), bu.blood_type
ORDER BY month DESC, bu.blood_type;
