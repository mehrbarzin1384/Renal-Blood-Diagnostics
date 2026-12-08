-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 05_rls.sql: Row-Level Security (RLS) Policies for Multi-Hospital Isolation
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 7.1 Enable RLS on Sensitive Clinical Tables
-- ------------------------------------------------------------------------------
ALTER TABLE patient ENABLE ROW LEVEL SECURITY;
ALTER TABLE donation ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_unit ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfusion ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 7.2 Patient RLS Policy
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS patient_hospital_isolation ON patient;
CREATE POLICY patient_hospital_isolation ON patient
FOR ALL
USING (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
)
WITH CHECK (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
);

-- ------------------------------------------------------------------------------
-- 7.3 Donation RLS Policy
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS donation_hospital_isolation ON donation;
CREATE POLICY donation_hospital_isolation ON donation
FOR ALL
USING (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
)
WITH CHECK (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
);

-- ------------------------------------------------------------------------------
-- 7.4 Blood Unit RLS Policy
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS blood_unit_hospital_isolation ON blood_unit;
CREATE POLICY blood_unit_hospital_isolation ON blood_unit
FOR ALL
USING (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR EXISTS (
        SELECT 1 FROM donation d 
        WHERE d.donation_id = blood_unit.donation_id 
          AND d.hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
    )
)
WITH CHECK (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR EXISTS (
        SELECT 1 FROM donation d 
        WHERE d.donation_id = blood_unit.donation_id 
          AND d.hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
    )
);

-- ------------------------------------------------------------------------------
-- 7.5 Transfusion RLS Policy
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS transfusion_hospital_isolation ON transfusion;
CREATE POLICY transfusion_hospital_isolation ON transfusion
FOR ALL
USING (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR EXISTS (
        SELECT 1 FROM patient p 
        WHERE p.patient_id = transfusion.patient_id 
          AND p.hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
    )
)
WITH CHECK (
    COALESCE(NULLIF(current_setting('app.role', TRUE), ''), 'admin') IN ('admin', 'coordinator')
    OR EXISTS (
        SELECT 1 FROM patient p 
        WHERE p.patient_id = transfusion.patient_id 
          AND p.hospital_id = NULLIF(current_setting('app.hospital_id', TRUE), '')::INT
    )
);
