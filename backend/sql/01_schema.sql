-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- Course: Database Systems (Fall 1405-1406) | Shahid Bahonar University of Kerman
-- 01_schema.sql: 13 Core Entities + Support Entities + Indexes + Partitioning
-- ==============================================================================

-- Clean up existing objects if recreating
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS app_user CASCADE;
DROP TABLE IF EXISTS allocation CASCADE;
DROP TABLE IF EXISTS cycle_membership CASCADE;
DROP TABLE IF EXISTS exchange_cycle CASCADE;
DROP TABLE IF EXISTS organ CASCADE;
DROP TABLE IF EXISTS paired_donation CASCADE;
DROP TABLE IF EXISTS transfusion CASCADE;
DROP TABLE IF EXISTS blood_unit CASCADE;
DROP TABLE IF EXISTS donation CASCADE;
DROP TABLE IF EXISTS patient CASCADE;
DROP TABLE IF EXISTS donor CASCADE;
DROP TABLE IF EXISTS medical_staff CASCADE;
DROP TABLE IF EXISTS hospital CASCADE;
DROP TABLE IF EXISTS blood_type_compat CASCADE;
DROP TABLE IF EXISTS hla_compat CASCADE;

-- ------------------------------------------------------------------------------
-- 3.1 Entity: hospital
-- ------------------------------------------------------------------------------
CREATE TABLE hospital (
    hospital_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    city VARCHAR(80) NOT NULL,
    address TEXT,
    license_code VARCHAR(50) UNIQUE NOT NULL,
    has_transplant_unit BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_hospital_city ON hospital(city);

-- ------------------------------------------------------------------------------
-- 3.2 Entity: medical_staff
-- ------------------------------------------------------------------------------
CREATE TABLE medical_staff (
    staff_id SERIAL PRIMARY KEY,
    national_code VARCHAR(10) UNIQUE NOT NULL CHECK (national_code ~ '^\d{10}$'),
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('doctor','nurse','technician','coordinator')),
    license_code VARCHAR(50) UNIQUE,
    hospital_id INT NOT NULL REFERENCES hospital(hospital_id) ON DELETE RESTRICT,
    hire_date DATE,
    phone VARCHAR(20)
);

CREATE INDEX idx_staff_hospital ON medical_staff(hospital_id);

-- ------------------------------------------------------------------------------
-- 3.3 Entity: donor
-- ------------------------------------------------------------------------------
CREATE TABLE donor (
    donor_id SERIAL PRIMARY KEY,
    national_code VARCHAR(10) UNIQUE NOT NULL CHECK (national_code ~ '^\d{10}$'),
    full_name VARCHAR(120) NOT NULL,
    birth_date DATE NOT NULL,
    gender CHAR(1) CHECK (gender IN ('M','F')),
    blood_type VARCHAR(3) NOT NULL CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    hla_profile VARCHAR(64),
    last_donation_date DATE,
    is_organ_donor BOOLEAN DEFAULT FALSE,
    contact_phone VARCHAR(20),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_donor_blood_type ON donor(blood_type);
CREATE INDEX idx_donor_hla ON donor(hla_profile) WHERE hla_profile IS NOT NULL;
CREATE INDEX idx_donor_hla_gin ON donor USING gin (to_tsvector('simple', COALESCE(hla_profile,'')));

-- ------------------------------------------------------------------------------
-- 3.4 Entity: patient
-- ------------------------------------------------------------------------------
CREATE TABLE patient (
    patient_id SERIAL PRIMARY KEY,
    national_code VARCHAR(10) UNIQUE NOT NULL CHECK (national_code ~ '^\d{10}$'),
    full_name VARCHAR(120) NOT NULL,
    birth_date DATE NOT NULL,
    gender CHAR(1) CHECK (gender IN ('M','F')),
    blood_type VARCHAR(3) NOT NULL CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    hla_profile VARCHAR(64),
    urgency_level SMALLINT NOT NULL DEFAULT 1 CHECK (urgency_level BETWEEN 1 AND 3),
    waiting_since DATE DEFAULT CURRENT_DATE,
    hospital_id INT NOT NULL REFERENCES hospital(hospital_id) ON DELETE RESTRICT,
    requires_kidney BOOLEAN DEFAULT FALSE,
    requires_blood BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_patient_blood_type ON patient(blood_type);
CREATE INDEX idx_patient_urgency ON patient(urgency_level DESC, waiting_since ASC);
CREATE INDEX idx_patient_hospital ON patient(hospital_id);

-- ------------------------------------------------------------------------------
-- 3.5 Entity: donation
-- ------------------------------------------------------------------------------
CREATE TABLE donation (
    donation_id SERIAL PRIMARY KEY,
    donor_id INT NOT NULL REFERENCES donor(donor_id) ON DELETE RESTRICT,
    hospital_id INT NOT NULL REFERENCES hospital(hospital_id) ON DELETE RESTRICT,
    staff_id INT NOT NULL REFERENCES medical_staff(staff_id) ON DELETE RESTRICT,
    donation_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    donation_type VARCHAR(20) NOT NULL CHECK (donation_type IN ('whole_blood','plasmapheresis','plateletpheresis')),
    screening_status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (screening_status IN ('pending','passed','rejected')),
    notes TEXT
);

CREATE INDEX idx_donation_donor_date ON donation(donor_id, donation_date DESC);
CREATE INDEX idx_donation_hospital ON donation(hospital_id);

-- ------------------------------------------------------------------------------
-- 3.6 Entity: blood_unit (WEAK entity of donation)
-- ------------------------------------------------------------------------------
CREATE TABLE blood_unit (
    donation_id INT NOT NULL REFERENCES donation(donation_id) ON DELETE CASCADE,
    fraction_no SMALLINT NOT NULL CHECK (fraction_no > 0),
    blood_type VARCHAR(3) NOT NULL CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    volume_ml INT NOT NULL CHECK (volume_ml BETWEEN 100 AND 500),
    collection_date TIMESTAMPTZ NOT NULL,
    expiry_date TIMESTAMPTZ NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','transfused','expired','recalled')),
    PRIMARY KEY (donation_id, fraction_no),
    CHECK (expiry_date > collection_date)
);

CREATE INDEX idx_blood_unit_status_expiry ON blood_unit(status, expiry_date) WHERE status = 'available';
CREATE INDEX idx_blood_unit_type ON blood_unit(blood_type);
CREATE INDEX idx_blood_unit_fefo ON blood_unit(expiry_date) WHERE status = 'available';

-- ------------------------------------------------------------------------------
-- 3.7 Entity: transfusion (Partitioned by RANGE on transfusion_time)
-- ------------------------------------------------------------------------------
CREATE TABLE transfusion (
    transfusion_id BIGSERIAL,
    blood_unit_donation_id INT NOT NULL,
    blood_unit_fraction_no SMALLINT NOT NULL,
    patient_id INT NOT NULL REFERENCES patient(patient_id) ON DELETE RESTRICT,
    staff_id INT NOT NULL REFERENCES medical_staff(staff_id) ON DELETE RESTRICT,
    transfusion_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    volume_transfused INT NOT NULL CHECK (volume_transfused > 0),
    reaction BOOLEAN DEFAULT FALSE,
    reaction_notes TEXT,
    FOREIGN KEY (blood_unit_donation_id, blood_unit_fraction_no)
        REFERENCES blood_unit(donation_id, fraction_no) ON DELETE RESTRICT,
    PRIMARY KEY (transfusion_id, transfusion_time)
) PARTITION BY RANGE (transfusion_time);

CREATE INDEX idx_transfusion_time ON transfusion(transfusion_time DESC);
CREATE INDEX idx_transfusion_patient ON transfusion(patient_id);
CREATE INDEX idx_transfusion_unit ON transfusion(blood_unit_donation_id, blood_unit_fraction_no);

-- Partition creation for 2025, 2026, 2027 (covers historical + future months)
CREATE TABLE transfusion_2025_10 PARTITION OF transfusion
    FOR VALUES FROM ('2025-10-01 00:00:00+00') TO ('2025-11-01 00:00:00+00');
CREATE TABLE transfusion_2025_11 PARTITION OF transfusion
    FOR VALUES FROM ('2025-11-01 00:00:00+00') TO ('2025-12-01 00:00:00+00');
CREATE TABLE transfusion_2025_12 PARTITION OF transfusion
    FOR VALUES FROM ('2025-12-01 00:00:00+00') TO ('2026-01-01 00:00:00+00');

CREATE TABLE transfusion_2026_01 PARTITION OF transfusion
    FOR VALUES FROM ('2026-01-01 00:00:00+00') TO ('2026-02-01 00:00:00+00');
CREATE TABLE transfusion_2026_02 PARTITION OF transfusion
    FOR VALUES FROM ('2026-02-01 00:00:00+00') TO ('2026-03-01 00:00:00+00');
CREATE TABLE transfusion_2026_03 PARTITION OF transfusion
    FOR VALUES FROM ('2026-03-01 00:00:00+00') TO ('2026-04-01 00:00:00+00');
CREATE TABLE transfusion_2026_04 PARTITION OF transfusion
    FOR VALUES FROM ('2026-04-01 00:00:00+00') TO ('2026-05-01 00:00:00+00');
CREATE TABLE transfusion_2026_05 PARTITION OF transfusion
    FOR VALUES FROM ('2026-05-01 00:00:00+00') TO ('2026-06-01 00:00:00+00');
CREATE TABLE transfusion_2026_06 PARTITION OF transfusion
    FOR VALUES FROM ('2026-06-01 00:00:00+00') TO ('2026-07-01 00:00:00+00');
CREATE TABLE transfusion_2026_07 PARTITION OF transfusion
    FOR VALUES FROM ('2026-07-01 00:00:00+00') TO ('2026-08-01 00:00:00+00');
CREATE TABLE transfusion_2026_08 PARTITION OF transfusion
    FOR VALUES FROM ('2026-08-01 00:00:00+00') TO ('2026-09-01 00:00:00+00');
CREATE TABLE transfusion_2026_09 PARTITION OF transfusion
    FOR VALUES FROM ('2026-09-01 00:00:00+00') TO ('2026-10-01 00:00:00+00');
CREATE TABLE transfusion_2026_10 PARTITION OF transfusion
    FOR VALUES FROM ('2026-10-01 00:00:00+00') TO ('2026-11-01 00:00:00+00');
CREATE TABLE transfusion_2026_11 PARTITION OF transfusion
    FOR VALUES FROM ('2026-11-01 00:00:00+00') TO ('2026-12-01 00:00:00+00');
CREATE TABLE transfusion_2026_12 PARTITION OF transfusion
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');

CREATE TABLE transfusion_2027_01 PARTITION OF transfusion
    FOR VALUES FROM ('2027-01-01 00:00:00+00') TO ('2027-02-01 00:00:00+00');
CREATE TABLE transfusion_2027_02 PARTITION OF transfusion
    FOR VALUES FROM ('2027-02-01 00:00:00+00') TO ('2027-03-01 00:00:00+00');
CREATE TABLE transfusion_2027_03 PARTITION OF transfusion
    FOR VALUES FROM ('2027-03-01 00:00:00+00') TO ('2027-04-01 00:00:00+00');
CREATE TABLE transfusion_default PARTITION OF transfusion DEFAULT;

-- ------------------------------------------------------------------------------
-- 3.8 Entity: paired_donation
-- ------------------------------------------------------------------------------
CREATE TABLE paired_donation (
    pair_id SERIAL PRIMARY KEY,
    donor_id INT NOT NULL REFERENCES donor(donor_id) ON DELETE RESTRICT,
    patient_id INT NOT NULL REFERENCES patient(patient_id) ON DELETE RESTRICT,
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    compatibility_status VARCHAR(25) NOT NULL CHECK (compatibility_status IN ('incompatible_blood','incompatible_hla','both','compatible')),
    is_active BOOLEAN DEFAULT TRUE,
    CONSTRAINT uq_donor_active_pair UNIQUE (donor_id),
    CONSTRAINT uq_patient_active_pair UNIQUE (patient_id)
);

CREATE INDEX idx_pair_active ON paired_donation(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_pair_donor ON paired_donation(donor_id);
CREATE INDEX idx_pair_patient ON paired_donation(patient_id);

-- ------------------------------------------------------------------------------
-- 3.9 Entity: organ (WEAK entity of paired_donation)
-- ------------------------------------------------------------------------------
CREATE TABLE organ (
    pair_id INT NOT NULL REFERENCES paired_donation(pair_id) ON DELETE CASCADE,
    organ_no SMALLINT NOT NULL CHECK (organ_no IN (1,2)),
    organ_type VARCHAR(20) DEFAULT 'kidney',
    blood_type VARCHAR(3) NOT NULL CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    hla_profile VARCHAR(64),
    harvest_date DATE,
    cold_ischemia_limit_hours INT DEFAULT 24,
    status VARCHAR(15) NOT NULL DEFAULT 'available' CHECK (status IN ('available','allocated','transplanted','discarded')),
    PRIMARY KEY (pair_id, organ_no)
);

CREATE INDEX idx_organ_status ON organ(status);

-- ------------------------------------------------------------------------------
-- 3.10 Entity: exchange_cycle
-- ------------------------------------------------------------------------------
CREATE TABLE exchange_cycle (
    cycle_id SERIAL PRIMARY KEY,
    cycle_size SMALLINT NOT NULL CHECK (cycle_size BETWEEN 2 AND 4),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(15) NOT NULL DEFAULT 'candidate' CHECK (status IN ('candidate','active','completed','failed')),
    total_survival_score NUMERIC(6,2) DEFAULT 0,
    notes TEXT
);

CREATE INDEX idx_cycle_status ON exchange_cycle(status);
CREATE INDEX idx_cycle_candidate ON exchange_cycle(total_survival_score DESC) WHERE status = 'candidate';

-- ------------------------------------------------------------------------------
-- 3.11 Entity: cycle_membership (M:N bridge)
-- ------------------------------------------------------------------------------
CREATE TABLE cycle_membership (
    cycle_id INT NOT NULL REFERENCES exchange_cycle(cycle_id) ON DELETE CASCADE,
    pair_id INT NOT NULL REFERENCES paired_donation(pair_id) ON DELETE CASCADE,
    position SMALLINT NOT NULL,
    PRIMARY KEY (cycle_id, pair_id),
    UNIQUE (cycle_id, position)
);

CREATE INDEX idx_membership_pair ON cycle_membership(pair_id);

-- ------------------------------------------------------------------------------
-- 3.12 Entity: allocation
-- ------------------------------------------------------------------------------
CREATE TABLE allocation (
    allocation_id SERIAL PRIMARY KEY,
    cycle_id INT NOT NULL REFERENCES exchange_cycle(cycle_id) ON DELETE CASCADE,
    organ_pair_id INT NOT NULL,
    organ_no SMALLINT NOT NULL,
    recipient_patient_id INT NOT NULL REFERENCES patient(patient_id) ON DELETE RESTRICT,
    allocated_at TIMESTAMPTZ DEFAULT NOW(),
    transplant_date DATE,
    surgery_status VARCHAR(15) NOT NULL DEFAULT 'scheduled' CHECK (surgery_status IN ('scheduled','completed','cancelled')),
    FOREIGN KEY (organ_pair_id, organ_no) REFERENCES organ(pair_id, organ_no) ON DELETE RESTRICT,
    CONSTRAINT uq_organ_allocated UNIQUE (organ_pair_id, organ_no),
    CONSTRAINT uq_patient_allocated UNIQUE (recipient_patient_id)
);

CREATE INDEX idx_allocation_status ON allocation(surgery_status, transplant_date);
CREATE INDEX idx_allocation_cycle ON allocation(cycle_id);

-- ------------------------------------------------------------------------------
-- 3.13 Entity: blood_type_compat (Reference Table)
-- ------------------------------------------------------------------------------
CREATE TABLE blood_type_compat (
    recipient_type VARCHAR(3) NOT NULL CHECK (recipient_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    donor_type VARCHAR(3) NOT NULL CHECK (donor_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    can_receive BOOLEAN NOT NULL,
    PRIMARY KEY (recipient_type, donor_type)
);

-- ------------------------------------------------------------------------------
-- 3.14 Entity: hla_compat (Reference Table)
-- ------------------------------------------------------------------------------
CREATE TABLE hla_compat (
    donor_hla_pattern VARCHAR(64) NOT NULL,
    recipient_hla_pattern VARCHAR(64) NOT NULL,
    mismatch_count SMALLINT NOT NULL CHECK (mismatch_count BETWEEN 0 AND 6),
    can_transplant BOOLEAN NOT NULL,
    PRIMARY KEY (donor_hla_pattern, recipient_hla_pattern)
);

-- ------------------------------------------------------------------------------
-- 3.15 Support Entities: app_user & audit_log
-- ------------------------------------------------------------------------------
CREATE TABLE app_user (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin','coordinator','doctor','nurse','viewer')),
    hospital_id INT REFERENCES hospital(hospital_id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_username ON app_user(username);

CREATE TABLE audit_log (
    log_id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    action VARCHAR(10) NOT NULL CHECK (action IN ('INSERT','UPDATE','DELETE')),
    record_id TEXT,
    actor_id INT,
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    old_data JSONB,
    new_data JSONB
);

CREATE INDEX idx_audit_table_time ON audit_log(table_name, changed_at DESC);
