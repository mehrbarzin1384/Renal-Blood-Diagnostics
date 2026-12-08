-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 02_triggers.sql: PL/pgSQL Triggers for Integrity, Validation, and Auditing
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 4.1 Trigger: Donation interval check (minimum 8 weeks / 56 days for whole blood)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_check_donation_interval()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.donation_type = 'whole_blood' THEN
        IF EXISTS (
            SELECT 1 FROM donation
            WHERE donor_id = NEW.donor_id
              AND donation_type = 'whole_blood'
              AND donation_date > NEW.donation_date - INTERVAL '56 days'
              AND donation_date <= NEW.donation_date
              AND donation_id <> COALESCE(NEW.donation_id, -1)
        ) THEN
            RAISE EXCEPTION 'Donor % donated whole blood within last 8 weeks (56 days)', NEW.donor_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_donation_interval ON donation;
CREATE TRIGGER trg_check_donation_interval
BEFORE INSERT ON donation
FOR EACH ROW EXECUTE FUNCTION fn_check_donation_interval();

-- ------------------------------------------------------------------------------
-- 4.2 Trigger: Auto-update donor's last_donation_date
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_update_donor_last_donation()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE donor
    SET last_donation_date = (NEW.donation_date AT TIME ZONE 'UTC')::DATE
    WHERE donor_id = NEW.donor_id
      AND (last_donation_date IS NULL OR last_donation_date < (NEW.donation_date AT TIME ZONE 'UTC')::DATE);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_donor_last_donation ON donation;
CREATE TRIGGER trg_update_donor_last_donation
AFTER INSERT ON donation
FOR EACH ROW EXECUTE FUNCTION fn_update_donor_last_donation();

-- ------------------------------------------------------------------------------
-- 4.3 Trigger: Block transfusion if blood unit not available or expired
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_validate_transfusion()
RETURNS TRIGGER AS $$
DECLARE
    unit_status VARCHAR(15);
    unit_expiry TIMESTAMPTZ;
BEGIN
    SELECT status, expiry_date INTO unit_status, unit_expiry
    FROM blood_unit
    WHERE donation_id = NEW.blood_unit_donation_id
      AND fraction_no = NEW.blood_unit_fraction_no;
    
    IF unit_status IS NULL THEN
        RAISE EXCEPTION 'Blood unit (donation_id: %, fraction_no: %) does not exist', 
            NEW.blood_unit_donation_id, NEW.blood_unit_fraction_no;
    END IF;

    IF unit_status <> 'available' THEN
        RAISE EXCEPTION 'Blood unit is not available (status: %)', unit_status;
    END IF;

    IF unit_expiry < NEW.transfusion_time THEN
        RAISE EXCEPTION 'Blood unit expired on %', unit_expiry;
    END IF;
    
    UPDATE blood_unit 
    SET status = 'transfused'
    WHERE donation_id = NEW.blood_unit_donation_id
      AND fraction_no = NEW.blood_unit_fraction_no;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_transfusion ON transfusion;
CREATE TRIGGER trg_validate_transfusion
BEFORE INSERT ON transfusion
FOR EACH ROW EXECUTE FUNCTION fn_validate_transfusion();

-- ------------------------------------------------------------------------------
-- 4.4 Trigger: Blood type compatibility check on transfusion
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_check_blood_compatibility()
RETURNS TRIGGER AS $$
DECLARE
    patient_bt VARCHAR(3);
    unit_bt VARCHAR(3);
BEGIN
    SELECT blood_type INTO patient_bt FROM patient WHERE patient_id = NEW.patient_id;
    IF patient_bt IS NULL THEN
        RAISE EXCEPTION 'Patient with ID % does not exist', NEW.patient_id;
    END IF;

    SELECT blood_type INTO unit_bt FROM blood_unit 
    WHERE donation_id = NEW.blood_unit_donation_id AND fraction_no = NEW.blood_unit_fraction_no;
    
    IF NOT EXISTS (
        SELECT 1 FROM blood_type_compat
        WHERE recipient_type = patient_bt AND donor_type = unit_bt AND can_receive = TRUE
    ) THEN
        RAISE EXCEPTION 'Blood type % cannot be transfused to % (incompatible)', unit_bt, patient_bt;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_blood_compatibility ON transfusion;
CREATE TRIGGER trg_check_blood_compatibility
BEFORE INSERT ON transfusion
FOR EACH ROW EXECUTE FUNCTION fn_check_blood_compatibility();

-- ------------------------------------------------------------------------------
-- 4.5 Audit Trigger Function
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_audit_trigger()
RETURNS TRIGGER AS $$
DECLARE
    v_record_id TEXT;
    v_actor_id INT;
    v_app_user_setting TEXT;
BEGIN
    -- Extract actor ID if available from session setting
    BEGIN
        v_app_user_setting := current_setting('app.actor_id', TRUE);
        IF v_app_user_setting IS NOT NULL AND v_app_user_setting <> '' THEN
            v_actor_id := v_app_user_setting::INT;
        END IF;
    EXCEPTION WHEN OTHERS THEN
        v_actor_id := NULL;
    END;

    -- Extract record ID intelligently based on table primary key columns
    IF TG_TABLE_NAME = 'blood_unit' THEN
        v_record_id := COALESCE(NEW.donation_id::TEXT || '-' || NEW.fraction_no::TEXT,
                                OLD.donation_id::TEXT || '-' || OLD.fraction_no::TEXT);
    ELSIF TG_TABLE_NAME = 'organ' THEN
        v_record_id := COALESCE(NEW.pair_id::TEXT || '-' || NEW.organ_no::TEXT,
                                OLD.pair_id::TEXT || '-' || OLD.organ_no::TEXT);
    ELSIF TG_TABLE_NAME = 'cycle_membership' THEN
        v_record_id := COALESCE(NEW.cycle_id::TEXT || '-' || NEW.pair_id::TEXT,
                                OLD.cycle_id::TEXT || '-' || OLD.pair_id::TEXT);
    ELSE
        v_record_id := COALESCE(
            (to_jsonb(NEW)->>'donation_id'),
            (to_jsonb(NEW)->>'transfusion_id'),
            (to_jsonb(NEW)->>'pair_id'),
            (to_jsonb(NEW)->>'cycle_id'),
            (to_jsonb(NEW)->>'allocation_id'),
            (to_jsonb(NEW)->>'patient_id'),
            (to_jsonb(NEW)->>'donor_id'),
            (to_jsonb(NEW)->>'hospital_id'),
            (to_jsonb(NEW)->>'staff_id'),
            (to_jsonb(OLD)->>'donation_id'),
            (to_jsonb(OLD)->>'transfusion_id'),
            (to_jsonb(OLD)->>'pair_id'),
            (to_jsonb(OLD)->>'cycle_id'),
            (to_jsonb(OLD)->>'allocation_id'),
            (to_jsonb(OLD)->>'patient_id'),
            (to_jsonb(OLD)->>'donor_id'),
            'UNKNOWN'
        );
    END IF;

    INSERT INTO audit_log (table_name, action, record_id, actor_id, old_data, new_data)
    VALUES (
        TG_TABLE_NAME,
        TG_OP,
        v_record_id,
        v_actor_id,
        CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN to_jsonb(OLD) END,
        CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN to_jsonb(NEW) END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Attach audit trigger to business tables
DROP TRIGGER IF EXISTS trg_audit_donation ON donation;
CREATE TRIGGER trg_audit_donation
AFTER INSERT OR UPDATE OR DELETE ON donation
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

DROP TRIGGER IF EXISTS trg_audit_blood_unit ON blood_unit;
CREATE TRIGGER trg_audit_blood_unit
AFTER INSERT OR UPDATE OR DELETE ON blood_unit
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

DROP TRIGGER IF EXISTS trg_audit_transfusion ON transfusion;
CREATE TRIGGER trg_audit_transfusion
AFTER INSERT OR UPDATE OR DELETE ON transfusion
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

DROP TRIGGER IF EXISTS trg_audit_paired_donation ON paired_donation;
CREATE TRIGGER trg_audit_paired_donation
AFTER INSERT OR UPDATE OR DELETE ON paired_donation
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

DROP TRIGGER IF EXISTS trg_audit_allocation ON allocation;
CREATE TRIGGER trg_audit_allocation
AFTER INSERT OR UPDATE OR DELETE ON allocation
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();

DROP TRIGGER IF EXISTS trg_audit_exchange_cycle ON exchange_cycle;
CREATE TRIGGER trg_audit_exchange_cycle
AFTER INSERT OR UPDATE OR DELETE ON exchange_cycle
FOR EACH ROW EXECUTE FUNCTION fn_audit_trigger();
