-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM
-- Student: Mehrbarzin Rostami | ID: 402405013
-- 06_seed_reference.sql: Complete Reference Tables (Blood Compatibility & HLA)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- Seed blood_type_compat (Exact 64 Combinations)
-- Standard Red Blood Cell (Erythrocyte) Transfusion Compatibility
-- ------------------------------------------------------------------------------
INSERT INTO blood_type_compat (recipient_type, donor_type, can_receive) VALUES
-- Recipient O- (Can only receive O-)
('O-', 'O-', TRUE),
('O-', 'O+', FALSE),
('O-', 'A-', FALSE),
('O-', 'A+', FALSE),
('O-', 'B-', FALSE),
('O-', 'B+', FALSE),
('O-', 'AB-', FALSE),
('O-', 'AB+', FALSE),

-- Recipient O+ (Can receive O-, O+)
('O+', 'O-', TRUE),
('O+', 'O+', TRUE),
('O+', 'A-', FALSE),
('O+', 'A+', FALSE),
('O+', 'B-', FALSE),
('O+', 'B+', FALSE),
('O+', 'AB-', FALSE),
('O+', 'AB+', FALSE),

-- Recipient A- (Can receive O-, A-)
('A-', 'O-', TRUE),
('A-', 'O+', FALSE),
('A-', 'A-', TRUE),
('A-', 'A+', FALSE),
('A-', 'B-', FALSE),
('A-', 'B+', FALSE),
('A-', 'AB-', FALSE),
('A-', 'AB+', FALSE),

-- Recipient A+ (Can receive O-, O+, A-, A+)
('A+', 'O-', TRUE),
('A+', 'O+', TRUE),
('A+', 'A-', TRUE),
('A+', 'A+', TRUE),
('A+', 'B-', FALSE),
('A+', 'B+', FALSE),
('A+', 'AB-', FALSE),
('A+', 'AB+', FALSE),

-- Recipient B- (Can receive O-, B-)
('B-', 'O-', TRUE),
('B-', 'O+', FALSE),
('B-', 'A-', FALSE),
('B-', 'A+', FALSE),
('B-', 'B-', TRUE),
('B-', 'B+', FALSE),
('B-', 'AB-', FALSE),
('B-', 'AB+', FALSE),

-- Recipient B+ (Can receive O-, O+, B-, B+)
('B+', 'O-', TRUE),
('B+', 'O+', TRUE),
('B+', 'A-', FALSE),
('B+', 'A+', FALSE),
('B+', 'B-', TRUE),
('B+', 'B+', TRUE),
('B+', 'AB-', FALSE),
('B+', 'AB+', FALSE),

-- Recipient AB- (Can receive O-, A-, B-, AB-)
('AB-', 'O-', TRUE),
('AB-', 'O+', FALSE),
('AB-', 'A-', TRUE),
('AB-', 'A+', FALSE),
('AB-', 'B-', TRUE),
('AB-', 'B+', FALSE),
('AB-', 'AB-', TRUE),
('AB-', 'AB+', FALSE),

-- Recipient AB+ (Universal Recipient: Can receive from all 8)
('AB+', 'O-', TRUE),
('AB+', 'O+', TRUE),
('AB+', 'A-', TRUE),
('AB+', 'A+', TRUE),
('AB+', 'B-', TRUE),
('AB+', 'B+', TRUE),
('AB+', 'AB-', TRUE),
('AB+', 'AB+', TRUE)
ON CONFLICT (recipient_type, donor_type) DO UPDATE
SET can_receive = EXCLUDED.can_receive;

-- ------------------------------------------------------------------------------
-- Seed hla_compat
-- Common 6-allele clinical HLA profiles (A, B, DR loci)
-- Mismatch <= 3 allows transplantation; Mismatch > 3 is rejected
-- ------------------------------------------------------------------------------
INSERT INTO hla_compat (donor_hla_pattern, recipient_hla_pattern, mismatch_count, can_transplant) VALUES
-- Identical matches (0 mismatch)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A02-A24-B07-B44-DR04-DR15', 0, TRUE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A01-A03-B08-B35-DR01-DR03', 0, TRUE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A02-A11-B18-B51-DR11-DR13', 0, TRUE),
('HLA-A24-A30-B13-B40-DR07-DR09', 'HLA-A24-A30-B13-B40-DR07-DR09', 0, TRUE),
('HLA-A03-A26-B27-B38-DR04-DR08', 'HLA-A03-A26-B27-B38-DR04-DR08', 0, TRUE),
('HLA-A01-A02-B07-B08-DR03-DR04', 'HLA-A01-A02-B07-B08-DR03-DR04', 0, TRUE),
('HLA-A11-A24-B35-B51-DR11-DR15', 'HLA-A11-A24-B35-B51-DR11-DR15', 0, TRUE),
('HLA-A02-A03-B44-B57-DR07-DR13', 'HLA-A02-A03-B44-B57-DR07-DR13', 0, TRUE),

-- Low mismatch (1 mismatch - highly favorable)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A02-A24-B07-B44-DR04-DR07', 1, TRUE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A01-A03-B08-B35-DR01-DR04', 1, TRUE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A02-A11-B18-B51-DR11-DR15', 1, TRUE),
('HLA-A24-A30-B13-B40-DR07-DR09', 'HLA-A24-A30-B13-B40-DR07-DR11', 1, TRUE),
('HLA-A01-A02-B07-B08-DR03-DR04', 'HLA-A01-A02-B07-B08-DR03-DR15', 1, TRUE),

-- Moderate mismatch (2 mismatches - transplantable)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A02-A03-B07-B35-DR04-DR15', 2, TRUE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A01-A24-B08-B44-DR01-DR03', 2, TRUE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A02-A26-B18-B27-DR11-DR13', 2, TRUE),
('HLA-A01-A02-B07-B08-DR03-DR04', 'HLA-A02-A24-B07-B44-DR04-DR15', 2, TRUE),
('HLA-A11-A24-B35-B51-DR11-DR15', 'HLA-A02-A11-B18-B51-DR11-DR13', 2, TRUE),
('HLA-A02-A03-B44-B57-DR07-DR13', 'HLA-A24-A30-B13-B40-DR07-DR09', 2, TRUE),

-- Acceptable mismatch threshold (3 mismatches - transplantable with immunosuppression)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A01-A03-B08-B35-DR01-DR03', 3, TRUE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A02-A11-B18-B51-DR11-DR13', 3, TRUE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A24-A30-B13-B40-DR07-DR09', 3, TRUE),
('HLA-A24-A30-B13-B40-DR07-DR09', 'HLA-A03-A26-B27-B38-DR04-DR08', 3, TRUE),
('HLA-A03-A26-B27-B38-DR04-DR08', 'HLA-A01-A02-B07-B08-DR03-DR04', 3, TRUE),
('HLA-A11-A24-B35-B51-DR11-DR15', 'HLA-A01-A03-B08-B35-DR01-DR03', 3, TRUE),

-- High mismatch (4 mismatches - incompatible / not transplantable)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A24-A30-B13-B40-DR07-DR09', 4, FALSE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A03-A26-B27-B38-DR04-DR08', 4, FALSE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A01-A02-B07-B08-DR03-DR04', 4, FALSE),
('HLA-A03-A26-B27-B38-DR04-DR08', 'HLA-A11-A24-B35-B51-DR11-DR15', 4, FALSE),

-- Extreme mismatch (5 and 6 mismatches - strictly incompatible)
('HLA-A02-A24-B07-B44-DR04-DR15', 'HLA-A03-A26-B27-B38-DR04-DR08', 5, FALSE),
('HLA-A24-A30-B13-B40-DR07-DR09', 'HLA-A01-A02-B07-B08-DR03-DR04', 5, FALSE),
('HLA-A01-A03-B08-B35-DR01-DR03', 'HLA-A24-A30-B13-B40-DR07-DR09', 6, FALSE),
('HLA-A02-A11-B18-B51-DR11-DR13', 'HLA-A03-A26-B27-B38-DR04-DR08', 6, FALSE),
('HLA-A02-A03-B44-B57-DR07-DR13', 'HLA-A01-A03-B08-B35-DR01-DR03', 6, FALSE)
ON CONFLICT (donor_hla_pattern, recipient_hla_pattern) DO UPDATE
SET mismatch_count = EXCLUDED.mismatch_count,
    can_transplant = EXCLUDED.can_transplant;
