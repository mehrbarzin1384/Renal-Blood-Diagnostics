-- ==============================================================================
-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM - REALISTIC SEED DATA
-- Student: Mehrbarzin Rostami | ID: 402405013 | Shahid Bahonar University of Kerman
-- ==============================================================================

-- 1. Hospitals (10 Iranian Medical Centers)
INSERT INTO hospital (name, city, address, license_code, has_transplant_unit) VALUES
('بیمارستان شهید باهنر کرمان', 'Kerman', 'کرمان، خیابان شهید بهشتی', 'HOSP-KER-001', TRUE),
('بیمارستان افضلی‌پور کرمان', 'Kerman', 'کرمان، میدان پژوهش', 'HOSP-KER-002', TRUE),
('بیمارستان پیامبر اعظم کرمان', 'Kerman', 'کرمان، بلوار جمهوری', 'HOSP-KER-003', FALSE),
('بیمارستان شریعتی تهران', 'Tehran', 'تهران، خیابان کارگر شمالی', 'HOSP-TEH-001', TRUE),
('مجتمع بیمارستانی امام خمینی تهران', 'Tehran', 'تهران، انتهای بلوار کشاورز', 'HOSP-TEH-002', TRUE),
('بیمارستان سینا تهران', 'Tehran', 'تهران، میدان حسن آباد', 'HOSP-TEH-003', TRUE),
('بیمارستان نمازی شیراز', 'Shiraz', 'شیراز، میدان نمازی', 'HOSP-SHZ-001', TRUE),
('بیمارستان شهید فقیهی شیراز', 'Shiraz', 'شیراز، خیابان زند', 'HOSP-SHZ-002', FALSE),
('بیمارستان الزهرا اصفهان', 'Isfahan', 'اصفهان، بلوار صفه', 'HOSP-ESF-001', TRUE),
('بیمارستان امام رضا مشهد', 'Mashhad', 'مشهد، خیابان ابن سینا', 'HOSP-MSH-001', TRUE) ON CONFLICT (license_code) DO NOTHING;

-- 2. Medical Staff (20 Doctors, Nurses, Coordinators)
INSERT INTO medical_staff (national_code, full_name, role, license_code, hospital_id, hire_date, phone) VALUES
('3000000101', 'محمد محمدی', 'coordinator', 'MED-10001', 2, '2022-01-15', '09131000101'),
('3000000102', 'مریم حسینی', 'nurse', 'MED-10002', 3, '2022-01-15', '09131000102'),
('3000000103', 'رضا صادقی', 'technician', 'MED-10003', 4, '2022-01-15', '09131000103'),
('3000000104', 'دکتر نرگس کریمی', 'doctor', 'MED-10004', 5, '2022-01-15', '09131000104'),
('3000000105', 'امیر موسوی', 'coordinator', 'MED-10005', 6, '2022-01-15', '09131000105'),
('3000000106', 'بهار مرادی', 'nurse', 'MED-10006', 7, '2022-01-15', '09131000106'),
('3000000107', 'سجاد جعفری', 'technician', 'MED-10007', 8, '2022-01-15', '09131000107'),
('3000000108', 'دکتر آیدا رضایی', 'doctor', 'MED-10008', 9, '2022-01-15', '09131000108'),
('3000000109', 'مجید حیدری', 'coordinator', 'MED-10009', 10, '2022-01-15', '09131000109'),
('3000000110', 'مهسا ابراهیمی', 'nurse', 'MED-10010', 1, '2022-01-15', '09131000110'),
('3000000111', 'نیما باقری', 'technician', 'MED-10011', 2, '2022-01-15', '09131000111'),
('3000000112', 'دکتر الهام کاظمی', 'doctor', 'MED-10012', 3, '2022-01-15', '09131000112'),
('3000000113', 'پویان احمدی', 'coordinator', 'MED-10013', 4, '2022-01-15', '09131000113'),
('3000000114', 'مینا طاهری', 'nurse', 'MED-10014', 5, '2022-01-15', '09131000114'),
('3000000115', 'کیان نجفی', 'technician', 'MED-10015', 6, '2022-01-15', '09131000115'),
('3000000116', 'دکتر سمیرا نوری', 'doctor', 'MED-10016', 7, '2022-01-15', '09131000116'),
('3000000117', 'دانیال قاسمی', 'coordinator', 'MED-10017', 8, '2022-01-15', '09131000117'),
('3000000118', 'ریحانه اکبری', 'nurse', 'MED-10018', 9, '2022-01-15', '09131000118'),
('3000000119', 'سعید رحیمی', 'technician', 'MED-10019', 10, '2022-01-15', '09131000119'),
('3000000120', 'دکتر فاطمه صالحی', 'doctor', 'MED-10020', 1, '2022-01-15', '09131000120') ON CONFLICT (national_code) DO NOTHING;

-- 3. Donors (80 Donors with Mendelian Blood Distribution)
INSERT INTO donor (national_code, full_name, birth_date, gender, blood_type, hla_profile, last_donation_date, is_organ_donor, contact_phone) VALUES
('3000001001', 'محمد صادقی', '1971-02-02', 'M', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, TRUE, '09131001001'),
('3000001002', 'حسین مرادی', '1972-03-03', 'M', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, TRUE, '09131001002'),
('3000001003', 'سارا حیدری', '1973-04-04', 'F', 'B-', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, TRUE, '09131001003'),
('3000001004', 'مهدی کاظمی', '1974-05-05', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, TRUE, '09131001004'),
('3000001005', 'امیر نجفی', '1975-06-06', 'M', 'AB+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, TRUE, '09131001005'),
('3000001006', 'بهار اکبری', '1976-07-07', 'F', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, TRUE, '09131001006'),
('3000001007', 'سجاد زارع', '1977-08-08', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, TRUE, '09131001007'),
('3000001008', 'صادق هاشمی', '1978-09-09', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, TRUE, '09131001008'),
('3000001009', 'نیلوفر محمودی', '1979-10-10', 'F', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, TRUE, '09131001009'),
('3000001010', 'فرهاد رستمی', '1980-11-11', 'M', 'B+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, TRUE, '09131001010'),
('3000001011', 'نیما صادقی', '1981-12-12', 'M', 'O-', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, TRUE, '09131001011'),
('3000001012', 'الهام مرادی', '1982-01-13', 'F', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, TRUE, '09131001012'),
('3000001013', 'پویان حیدری', '1983-02-14', 'M', 'AB+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, TRUE, '09131001013'),
('3000001014', 'آرش کاظمی', '1984-03-15', 'M', 'AB+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, TRUE, '09131001014'),
('3000001015', 'یلدا نجفی', '1985-04-16', 'F', 'A+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, TRUE, '09131001015'),
('3000001016', 'مهربرزین اکبری', '1986-05-17', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, TRUE, '09131001016'),
('3000001017', 'دانیال زارع', '1987-06-18', 'M', 'O-', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, TRUE, '09131001017'),
('3000001018', 'ریحانه هاشمی', '1988-07-19', 'F', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, TRUE, '09131001018'),
('3000001019', 'سعید محمودی', '1989-08-20', 'M', 'O-', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, TRUE, '09131001019'),
('3000001020', 'علی رستمی', '1990-09-21', 'M', 'B+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, TRUE, '09131001020'),
('3000001021', 'زهرا صادقی', '1991-10-22', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, TRUE, '09131001021'),
('3000001022', 'حسین مرادی', '1992-11-23', 'M', 'A+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, TRUE, '09131001022'),
('3000001023', 'رضا حیدری', '1993-12-24', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, TRUE, '09131001023'),
('3000001024', 'نرگس کاظمی', '1994-01-25', 'F', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, TRUE, '09131001024'),
('3000001025', 'امیر نجفی', '1995-02-26', 'M', 'A-', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, TRUE, '09131001025'),
('3000001026', 'احسان اکبری', '1996-03-27', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, TRUE, '09131001026'),
('3000001027', 'رویا زارع', '1997-04-28', 'F', 'AB+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, TRUE, '09131001027'),
('3000001028', 'صادق هاشمی', '1998-05-01', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, TRUE, '09131001028'),
('3000001029', 'مجید محمودی', '1999-06-02', 'M', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, TRUE, '09131001029'),
('3000001030', 'مهسا رستمی', '2000-07-03', 'F', 'A+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, TRUE, '09131001030'),
('3000001031', 'نیما صادقی', '2001-08-04', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, TRUE, '09131001031'),
('3000001032', 'سینا مرادی', '2002-09-05', 'M', 'O-', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, TRUE, '09131001032'),
('3000001033', 'ندا حیدری', '2003-10-06', 'F', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, TRUE, '09131001033'),
('3000001034', 'آرش کاظمی', '2004-11-07', 'M', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, TRUE, '09131001034'),
('3000001035', 'کیان نجفی', '1970-12-08', 'M', 'A-', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, TRUE, '09131001035'),
('3000001036', 'سمیرا اکبری', '1971-01-09', 'F', 'AB+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001036'),
('3000001037', 'دانیال زارع', '1972-02-10', 'M', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001037'),
('3000001038', 'سامان هاشمی', '1973-03-11', 'M', 'B-', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001038'),
('3000001039', 'نسرین محمودی', '1974-04-12', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001039'),
('3000001040', 'علی رستمی', '1975-05-13', 'M', 'B+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001040'),
('3000001041', 'محمد صادقی', '1976-06-14', 'M', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, FALSE, '09131001041'),
('3000001042', 'مریم مرادی', '1977-07-15', 'F', 'A-', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, FALSE, '09131001042'),
('3000001043', 'رضا حیدری', '1978-08-16', 'M', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, FALSE, '09131001043'),
('3000001044', 'مهدی کاظمی', '1979-09-17', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001044'),
('3000001045', 'زینب نجفی', '1980-10-18', 'F', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001045'),
('3000001046', 'احسان اکبری', '1981-11-19', 'M', 'B+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001046'),
('3000001047', 'سجاد زارع', '1982-12-20', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001047'),
('3000001048', 'آیدا هاشمی', '1983-01-21', 'F', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001048'),
('3000001049', 'مجید محمودی', '1984-02-22', 'M', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, FALSE, '09131001049'),
('3000001050', 'فرهاد رستمی', '1985-03-23', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, FALSE, '09131001050'),
('3000001051', 'شیما صادقی', '1986-04-24', 'F', 'O+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, FALSE, '09131001051'),
('3000001052', 'سینا مرادی', '1987-05-25', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001052'),
('3000001053', 'پویان حیدری', '1988-06-26', 'M', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001053'),
('3000001054', 'مینا کاظمی', '1989-07-27', 'F', 'AB+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001054'),
('3000001055', 'کیان نجفی', '1990-08-28', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001055'),
('3000001056', 'مهربرزین اکبری', '1991-09-01', 'M', 'O+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001056'),
('3000001057', 'پریسا زارع', '1992-10-02', 'F', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, FALSE, '09131001057'),
('3000001058', 'سامان هاشمی', '1993-11-03', 'M', 'A-', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, FALSE, '09131001058'),
('3000001059', 'سعید محمودی', '1994-12-04', 'M', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, FALSE, '09131001059'),
('3000001060', 'فاطمه رستمی', '1995-01-05', 'F', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001060'),
('3000001061', 'محمد صادقی', '1996-02-06', 'M', 'B+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001061'),
('3000001062', 'حسین مرادی', '1997-03-07', 'M', 'B+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001062'),
('3000001063', 'سارا حیدری', '1998-04-08', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001063'),
('3000001064', 'مهدی کاظمی', '1999-05-09', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001064'),
('3000001065', 'امیر نجفی', '2000-06-10', 'M', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, FALSE, '09131001065'),
('3000001066', 'بهار اکبری', '2001-07-11', 'F', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, FALSE, '09131001066'),
('3000001067', 'سجاد زارع', '2002-08-12', 'M', 'B+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, FALSE, '09131001067'),
('3000001068', 'صادق هاشمی', '2003-09-13', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001068'),
('3000001069', 'نیلوفر محمودی', '2004-10-14', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001069'),
('3000001070', 'فرهاد رستمی', '1970-11-15', 'M', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001070'),
('3000001071', 'نیما صادقی', '1971-12-16', 'M', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001071'),
('3000001072', 'الهام مرادی', '1972-01-17', 'F', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001072'),
('3000001073', 'پویان حیدری', '1973-02-18', 'M', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', NULL, FALSE, '09131001073'),
('3000001074', 'آرش کاظمی', '1974-03-19', 'M', 'O-', 'HLA-A02-A11-B18-B51-DR11-DR13', NULL, FALSE, '09131001074'),
('3000001075', 'یلدا نجفی', '1975-04-20', 'F', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', NULL, FALSE, '09131001075'),
('3000001076', 'مهربرزین اکبری', '1976-05-21', 'M', 'A+', 'HLA-A03-A26-B27-B38-DR04-DR08', NULL, FALSE, '09131001076'),
('3000001077', 'دانیال زارع', '1977-06-22', 'M', 'AB+', 'HLA-A01-A02-B07-B08-DR03-DR04', NULL, FALSE, '09131001077'),
('3000001078', 'ریحانه هاشمی', '1978-07-23', 'F', 'A+', 'HLA-A11-A24-B35-B51-DR11-DR15', NULL, FALSE, '09131001078'),
('3000001079', 'سعید محمودی', '1979-08-24', 'M', 'A+', 'HLA-A02-A03-B44-B57-DR07-DR13', NULL, FALSE, '09131001079'),
('3000001080', 'علی رستمی', '1980-09-25', 'M', 'O+', 'HLA-A02-A24-B07-B44-DR04-DR15', NULL, FALSE, '09131001080') ON CONFLICT (national_code) DO NOTHING;

-- 4. Patients (60 Patients with Urgency & Transfusion Needs)
INSERT INTO patient (national_code, full_name, birth_date, gender, blood_type, hla_profile, urgency_level, waiting_since, hospital_id, requires_kidney, requires_blood) VALUES
('3000002001', 'مریم موسوی', '1961-02-02', 'F', 'O+', 'HLA-A24-A30-B13-B40-DR07-DR09', 3, CURRENT_DATE - INTERVAL '37 days', 2, TRUE, TRUE),
('3000002002', 'مهدی ابراهیمی', '1962-03-03', 'M', 'A+', 'HLA-A03-A26-B27-B38-DR04-DR08', 3, CURRENT_DATE - INTERVAL '44 days', 3, TRUE, TRUE),
('3000002003', 'بهار نجفی', '1963-04-04', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 3, CURRENT_DATE - INTERVAL '51 days', 4, TRUE, TRUE),
('3000002004', 'صادق صالحی', '1964-05-05', 'M', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', 3, CURRENT_DATE - INTERVAL '58 days', 5, TRUE, TRUE),
('3000002005', 'مهسا امینی', '1965-06-06', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', 3, CURRENT_DATE - INTERVAL '65 days', 6, TRUE, TRUE),
('3000002006', 'سینا رستمی', '1966-07-07', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', 3, CURRENT_DATE - INTERVAL '72 days', 7, TRUE, TRUE),
('3000002007', 'مینا موسوی', '1967-08-08', 'F', 'AB-', 'HLA-A01-A03-B08-B35-DR01-DR03', 3, CURRENT_DATE - INTERVAL '79 days', 8, TRUE, TRUE),
('3000002008', 'مهربرزین ابراهیمی', '1968-09-09', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', 3, CURRENT_DATE - INTERVAL '86 days', 9, TRUE, TRUE),
('3000002009', 'ریحانه نجفی', '1969-10-10', 'F', 'O+', 'HLA-A24-A30-B13-B40-DR07-DR09', 3, CURRENT_DATE - INTERVAL '93 days', 10, TRUE, TRUE),
('3000002010', 'علی صالحی', '1970-11-11', 'M', 'A+', 'HLA-A03-A26-B27-B38-DR04-DR08', 3, CURRENT_DATE - INTERVAL '100 days', 1, TRUE, TRUE),
('3000002011', 'مریم امینی', '1971-12-12', 'F', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', 3, CURRENT_DATE - INTERVAL '107 days', 2, TRUE, TRUE),
('3000002012', 'مهدی رستمی', '1972-01-13', 'M', 'B+', 'HLA-A11-A24-B35-B51-DR11-DR15', 3, CURRENT_DATE - INTERVAL '114 days', 3, TRUE, TRUE),
('3000002013', 'بهار موسوی', '1973-02-14', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', 3, CURRENT_DATE - INTERVAL '121 days', 4, TRUE, TRUE),
('3000002014', 'صادق ابراهیمی', '1974-03-15', 'M', 'O+', 'HLA-A02-A24-B07-B44-DR04-DR15', 3, CURRENT_DATE - INTERVAL '128 days', 5, TRUE, TRUE),
('3000002015', 'مهسا نجفی', '1975-04-16', 'F', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', 3, CURRENT_DATE - INTERVAL '135 days', 6, TRUE, TRUE),
('3000002016', 'سینا صالحی', '1976-05-17', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', 2, CURRENT_DATE - INTERVAL '142 days', 7, TRUE, TRUE),
('3000002017', 'مینا امینی', '1977-06-18', 'F', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', 2, CURRENT_DATE - INTERVAL '149 days', 8, TRUE, TRUE),
('3000002018', 'مهربرزین رستمی', '1978-07-19', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', 2, CURRENT_DATE - INTERVAL '156 days', 9, TRUE, TRUE),
('3000002019', 'ریحانه موسوی', '1979-08-20', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 2, CURRENT_DATE - INTERVAL '163 days', 10, TRUE, TRUE),
('3000002020', 'علی ابراهیمی', '1980-09-21', 'M', 'A-', 'HLA-A11-A24-B35-B51-DR11-DR15', 2, CURRENT_DATE - INTERVAL '170 days', 1, TRUE, TRUE),
('3000002021', 'مریم نجفی', '1981-10-22', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', 2, CURRENT_DATE - INTERVAL '177 days', 2, TRUE, TRUE),
('3000002022', 'مهدی صالحی', '1982-11-23', 'M', 'O+', 'HLA-A02-A24-B07-B44-DR04-DR15', 2, CURRENT_DATE - INTERVAL '184 days', 3, TRUE, TRUE),
('3000002023', 'بهار امینی', '1983-12-24', 'F', 'A+', 'HLA-A01-A03-B08-B35-DR01-DR03', 2, CURRENT_DATE - INTERVAL '191 days', 4, TRUE, TRUE),
('3000002024', 'صادق رستمی', '1984-01-25', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', 2, CURRENT_DATE - INTERVAL '198 days', 5, TRUE, TRUE),
('3000002025', 'مهسا موسوی', '1985-02-26', 'F', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', 2, CURRENT_DATE - INTERVAL '205 days', 6, TRUE, TRUE),
('3000002026', 'سینا ابراهیمی', '1986-03-27', 'M', 'B+', 'HLA-A03-A26-B27-B38-DR04-DR08', 2, CURRENT_DATE - INTERVAL '212 days', 7, TRUE, TRUE),
('3000002027', 'مینا نجفی', '1987-04-28', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 2, CURRENT_DATE - INTERVAL '219 days', 8, TRUE, TRUE),
('3000002028', 'مهربرزین صالحی', '1988-05-01', 'M', 'A-', 'HLA-A11-A24-B35-B51-DR11-DR15', 2, CURRENT_DATE - INTERVAL '226 days', 9, TRUE, TRUE),
('3000002029', 'ریحانه امینی', '1989-06-02', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', 2, CURRENT_DATE - INTERVAL '233 days', 10, TRUE, TRUE),
('3000002030', 'علی رستمی', '1990-07-03', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', 2, CURRENT_DATE - INTERVAL '240 days', 1, TRUE, TRUE),
('3000002031', 'مریم موسوی', '1991-08-04', 'F', 'A+', 'HLA-A01-A03-B08-B35-DR01-DR03', 2, CURRENT_DATE - INTERVAL '247 days', 2, TRUE, TRUE),
('3000002032', 'مهدی ابراهیمی', '1992-09-05', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', 2, CURRENT_DATE - INTERVAL '254 days', 3, TRUE, TRUE),
('3000002033', 'بهار نجفی', '1993-10-06', 'F', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', 2, CURRENT_DATE - INTERVAL '261 days', 4, TRUE, TRUE),
('3000002034', 'صادق صالحی', '1994-11-07', 'M', 'O+', 'HLA-A03-A26-B27-B38-DR04-DR08', 2, CURRENT_DATE - INTERVAL '268 days', 5, TRUE, TRUE),
('3000002035', 'مهسا امینی', '1995-12-08', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 2, CURRENT_DATE - INTERVAL '275 days', 6, TRUE, TRUE),
('3000002036', 'سینا رستمی', '1996-01-09', 'M', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', 1, CURRENT_DATE - INTERVAL '282 days', 7, FALSE, TRUE),
('3000002037', 'مینا موسوی', '1997-02-10', 'F', 'O+', 'HLA-A02-A03-B44-B57-DR07-DR13', 1, CURRENT_DATE - INTERVAL '289 days', 8, FALSE, TRUE),
('3000002038', 'مهربرزین ابراهیمی', '1998-03-11', 'M', 'O+', 'HLA-A02-A24-B07-B44-DR04-DR15', 1, CURRENT_DATE - INTERVAL '296 days', 9, FALSE, TRUE),
('3000002039', 'ریحانه نجفی', '1999-04-12', 'F', 'AB+', 'HLA-A01-A03-B08-B35-DR01-DR03', 1, CURRENT_DATE - INTERVAL '303 days', 10, FALSE, TRUE),
('3000002040', 'علی صالحی', '2000-05-13', 'M', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', 1, CURRENT_DATE - INTERVAL '310 days', 1, FALSE, TRUE),
('3000002041', 'مریم امینی', '2001-06-14', 'F', 'O+', 'HLA-A24-A30-B13-B40-DR07-DR09', 1, CURRENT_DATE - INTERVAL '317 days', 2, FALSE, TRUE),
('3000002042', 'مهدی رستمی', '2002-07-15', 'M', 'A+', 'HLA-A03-A26-B27-B38-DR04-DR08', 1, CURRENT_DATE - INTERVAL '324 days', 3, FALSE, TRUE),
('3000002043', 'بهار موسوی', '2003-08-16', 'F', 'O+', 'HLA-A01-A02-B07-B08-DR03-DR04', 1, CURRENT_DATE - INTERVAL '331 days', 4, FALSE, TRUE),
('3000002044', 'صادق ابراهیمی', '2004-09-17', 'M', 'O-', 'HLA-A11-A24-B35-B51-DR11-DR15', 1, CURRENT_DATE - INTERVAL '338 days', 5, FALSE, TRUE),
('3000002045', 'مهسا نجفی', '1960-10-18', 'F', 'A+', 'HLA-A02-A03-B44-B57-DR07-DR13', 1, CURRENT_DATE - INTERVAL '345 days', 6, FALSE, TRUE),
('3000002046', 'سینا صالحی', '1961-11-19', 'M', 'A+', 'HLA-A02-A24-B07-B44-DR04-DR15', 1, CURRENT_DATE - INTERVAL '352 days', 7, FALSE, TRUE),
('3000002047', 'مینا امینی', '1962-12-20', 'F', 'B+', 'HLA-A01-A03-B08-B35-DR01-DR03', 1, CURRENT_DATE - INTERVAL '359 days', 8, FALSE, TRUE),
('3000002048', 'مهربرزین رستمی', '1963-01-21', 'M', 'O+', 'HLA-A02-A11-B18-B51-DR11-DR13', 1, CURRENT_DATE - INTERVAL '366 days', 9, FALSE, TRUE),
('3000002049', 'ریحانه موسوی', '1964-02-22', 'F', 'A+', 'HLA-A24-A30-B13-B40-DR07-DR09', 1, CURRENT_DATE - INTERVAL '373 days', 10, FALSE, TRUE),
('3000002050', 'علی ابراهیمی', '1965-03-23', 'M', 'A-', 'HLA-A03-A26-B27-B38-DR04-DR08', 1, CURRENT_DATE - INTERVAL '380 days', 1, FALSE, TRUE),
('3000002051', 'مریم نجفی', '1966-04-24', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 1, CURRENT_DATE - INTERVAL '387 days', 2, FALSE, TRUE),
('3000002052', 'مهدی صالحی', '1967-05-25', 'M', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', 1, CURRENT_DATE - INTERVAL '394 days', 3, FALSE, TRUE),
('3000002053', 'بهار امینی', '1968-06-26', 'F', 'B-', 'HLA-A02-A03-B44-B57-DR07-DR13', 1, CURRENT_DATE - INTERVAL '401 days', 4, FALSE, TRUE),
('3000002054', 'صادق رستمی', '1969-07-27', 'M', 'AB+', 'HLA-A02-A24-B07-B44-DR04-DR15', 1, CURRENT_DATE - INTERVAL '408 days', 5, FALSE, TRUE),
('3000002055', 'مهسا موسوی', '1970-08-28', 'F', 'O+', 'HLA-A01-A03-B08-B35-DR01-DR03', 1, CURRENT_DATE - INTERVAL '415 days', 6, FALSE, TRUE),
('3000002056', 'سینا ابراهیمی', '1971-09-01', 'M', 'A+', 'HLA-A02-A11-B18-B51-DR11-DR13', 1, CURRENT_DATE - INTERVAL '422 days', 7, FALSE, TRUE),
('3000002057', 'مینا نجفی', '1972-10-02', 'F', 'O+', 'HLA-A24-A30-B13-B40-DR07-DR09', 1, CURRENT_DATE - INTERVAL '429 days', 8, FALSE, TRUE),
('3000002058', 'مهربرزین صالحی', '1973-11-03', 'M', 'A-', 'HLA-A03-A26-B27-B38-DR04-DR08', 1, CURRENT_DATE - INTERVAL '436 days', 9, FALSE, TRUE),
('3000002059', 'ریحانه امینی', '1974-12-04', 'F', 'A+', 'HLA-A01-A02-B07-B08-DR03-DR04', 1, CURRENT_DATE - INTERVAL '443 days', 10, FALSE, TRUE),
('3000002060', 'علی رستمی', '1975-01-05', 'M', 'O+', 'HLA-A11-A24-B35-B51-DR11-DR15', 1, CURRENT_DATE - INTERVAL '450 days', 1, FALSE, TRUE) ON CONFLICT (national_code) DO NOTHING;

-- 5. Donations (100 Donations over last 6 months)
INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status, notes) VALUES
(1, 2, 2, NOW() - INTERVAL '178 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(2, 3, 3, NOW() - INTERVAL '176 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(3, 4, 4, NOW() - INTERVAL '174 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(4, 5, 5, NOW() - INTERVAL '173 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(5, 6, 6, NOW() - INTERVAL '171 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(6, 7, 7, NOW() - INTERVAL '169 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(7, 8, 8, NOW() - INTERVAL '168 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(8, 9, 9, NOW() - INTERVAL '166 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(9, 10, 10, NOW() - INTERVAL '164 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(10, 1, 11, NOW() - INTERVAL '163 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(11, 2, 12, NOW() - INTERVAL '161 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(12, 3, 13, NOW() - INTERVAL '159 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(13, 4, 14, NOW() - INTERVAL '157 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(14, 5, 15, NOW() - INTERVAL '156 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(15, 6, 16, NOW() - INTERVAL '154 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(16, 7, 17, NOW() - INTERVAL '152 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(17, 8, 18, NOW() - INTERVAL '151 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(18, 9, 19, NOW() - INTERVAL '149 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(19, 10, 20, NOW() - INTERVAL '147 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(20, 1, 1, NOW() - INTERVAL '146 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(21, 2, 2, NOW() - INTERVAL '144 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(22, 3, 3, NOW() - INTERVAL '142 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(23, 4, 4, NOW() - INTERVAL '140 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(24, 5, 5, NOW() - INTERVAL '139 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(25, 6, 6, NOW() - INTERVAL '137 days', 'whole_blood', 'rejected', 'عدم تایید در تست سرولوژی اولیه'),
(26, 7, 7, NOW() - INTERVAL '135 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(27, 8, 8, NOW() - INTERVAL '134 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(28, 9, 9, NOW() - INTERVAL '132 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(29, 10, 10, NOW() - INTERVAL '130 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(30, 1, 11, NOW() - INTERVAL '129 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(31, 2, 12, NOW() - INTERVAL '127 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(32, 3, 13, NOW() - INTERVAL '125 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(33, 4, 14, NOW() - INTERVAL '123 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(34, 5, 15, NOW() - INTERVAL '122 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(35, 6, 16, NOW() - INTERVAL '120 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(36, 7, 17, NOW() - INTERVAL '118 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(37, 8, 18, NOW() - INTERVAL '117 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(38, 9, 19, NOW() - INTERVAL '115 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(39, 10, 20, NOW() - INTERVAL '113 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(40, 1, 1, NOW() - INTERVAL '112 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(41, 2, 2, NOW() - INTERVAL '110 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(42, 3, 3, NOW() - INTERVAL '108 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(43, 4, 4, NOW() - INTERVAL '106 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(44, 5, 5, NOW() - INTERVAL '105 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(45, 6, 6, NOW() - INTERVAL '103 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(46, 7, 7, NOW() - INTERVAL '101 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(47, 8, 8, NOW() - INTERVAL '100 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(48, 9, 9, NOW() - INTERVAL '98 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(49, 10, 10, NOW() - INTERVAL '96 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(50, 1, 11, NOW() - INTERVAL '95 days', 'whole_blood', 'rejected', 'عدم تایید در تست سرولوژی اولیه'),
(1, 2, 12, NOW() - INTERVAL '93 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(2, 3, 13, NOW() - INTERVAL '91 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(3, 4, 14, NOW() - INTERVAL '89 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(4, 5, 15, NOW() - INTERVAL '88 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(5, 6, 16, NOW() - INTERVAL '86 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(6, 7, 17, NOW() - INTERVAL '84 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(7, 8, 18, NOW() - INTERVAL '83 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(8, 9, 19, NOW() - INTERVAL '81 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(9, 10, 20, NOW() - INTERVAL '79 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(10, 1, 1, NOW() - INTERVAL '78 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(11, 2, 2, NOW() - INTERVAL '76 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(12, 3, 3, NOW() - INTERVAL '74 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(13, 4, 4, NOW() - INTERVAL '72 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(14, 5, 5, NOW() - INTERVAL '71 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(15, 6, 6, NOW() - INTERVAL '69 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(16, 7, 7, NOW() - INTERVAL '67 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(17, 8, 8, NOW() - INTERVAL '66 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(18, 9, 9, NOW() - INTERVAL '64 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(19, 10, 10, NOW() - INTERVAL '62 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(20, 1, 11, NOW() - INTERVAL '61 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(21, 2, 12, NOW() - INTERVAL '59 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(22, 3, 13, NOW() - INTERVAL '57 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(23, 4, 14, NOW() - INTERVAL '55 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(24, 5, 15, NOW() - INTERVAL '54 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(25, 6, 16, NOW() - INTERVAL '52 days', 'whole_blood', 'rejected', 'عدم تایید در تست سرولوژی اولیه'),
(26, 7, 17, NOW() - INTERVAL '50 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(27, 8, 18, NOW() - INTERVAL '49 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(28, 9, 19, NOW() - INTERVAL '47 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(29, 10, 20, NOW() - INTERVAL '45 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(30, 1, 1, NOW() - INTERVAL '44 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(31, 2, 2, NOW() - INTERVAL '42 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(32, 3, 3, NOW() - INTERVAL '40 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(33, 4, 4, NOW() - INTERVAL '38 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(34, 5, 5, NOW() - INTERVAL '37 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(35, 6, 6, NOW() - INTERVAL '35 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(36, 7, 7, NOW() - INTERVAL '33 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(37, 8, 8, NOW() - INTERVAL '32 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(38, 9, 9, NOW() - INTERVAL '30 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(39, 10, 10, NOW() - INTERVAL '28 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(40, 1, 11, NOW() - INTERVAL '27 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(41, 2, 12, NOW() - INTERVAL '25 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(42, 3, 13, NOW() - INTERVAL '23 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(43, 4, 14, NOW() - INTERVAL '21 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(44, 5, 15, NOW() - INTERVAL '20 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(45, 6, 16, NOW() - INTERVAL '18 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(46, 7, 17, NOW() - INTERVAL '16 days', 'plasmapheresis', 'passed', 'غربالگری استاندارد کامل'),
(47, 8, 18, NOW() - INTERVAL '15 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(48, 9, 19, NOW() - INTERVAL '13 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(49, 10, 20, NOW() - INTERVAL '11 days', 'whole_blood', 'passed', 'غربالگری استاندارد کامل'),
(50, 1, 1, NOW() - INTERVAL '10 days', 'plasmapheresis', 'rejected', 'عدم تایید در تست سرولوژی اولیه');

-- 6. Blood Units (Fractionated Units with FEFO Expiry Tracking)

    INSERT INTO blood_unit (donation_id, fraction_no, blood_type, volume_ml, collection_date, expiry_date, status)
    SELECT 
        d.donation_id,
        frac.n::SMALLINT,
        dn.blood_type,
        CASE frac.n WHEN 1 THEN 250 WHEN 2 THEN 200 ELSE 150 END,
        d.donation_date,
        d.donation_date + INTERVAL '35 days',
        CASE 
            WHEN d.donation_id <= 35 AND frac.n = 1 THEN 'available'
            WHEN d.donation_date + INTERVAL '35 days' < NOW() THEN 'expired'
            WHEN d.donation_id % 7 = 0 THEN 'reserved'
            ELSE 'available'
        END
    FROM donation d
    JOIN donor dn ON dn.donor_id = d.donor_id
    CROSS JOIN (VALUES (1), (2)) AS frac(n)
    WHERE d.screening_status = 'passed'
    ON CONFLICT (donation_id, fraction_no) DO NOTHING;
    

-- 7. Transfusions (Historical and Completed Transfusions)

    INSERT INTO transfusion (blood_unit_donation_id, blood_unit_fraction_no, patient_id, staff_id, transfusion_time, volume_transfused, reaction, reaction_notes)
    SELECT 
        bu.donation_id,
        bu.fraction_no,
        p.patient_id,
        ((bu.donation_id % 20) + 1),
        bu.collection_date + INTERVAL '5 days',
        bu.volume_ml,
        (bu.donation_id % 7 = 0),
        CASE WHEN (bu.donation_id % 7 = 0) THEN 'تب و کهیر خفیف پس از تزریق' ELSE NULL END
    FROM blood_unit bu
    JOIN donation d ON d.donation_id = bu.donation_id
    JOIN patient p ON p.patient_id = ((bu.donation_id % 20) + 1)
    JOIN blood_type_compat btc ON btc.recipient_type = p.blood_type AND btc.donor_type = bu.blood_type AND btc.can_receive = TRUE
    WHERE bu.status = 'available' AND bu.donation_id <= 35 AND bu.fraction_no = 1
    ON CONFLICT DO NOTHING;
    

-- 8. Paired Donations with Structured Exchange Cycles

    -- Setup known compatible exchange pairs
    -- Donor 1 (A+) & Patient 1 (B+): Incompatible
    -- Donor 2 (B+) & Patient 2 (A+): Incompatible
    -- Together: Donor 1 -> Patient 2 (A+ -> A+), Donor 2 -> Patient 1 (B+ -> B+): Perfect 2-Cycle!

    UPDATE donor SET blood_type = 'A+', hla_profile = 'HLA-A02-A24-B07-B44-DR04-DR15' WHERE donor_id = 1;
    UPDATE patient SET blood_type = 'B+', hla_profile = 'HLA-A02-A24-B07-B44-DR04-DR15' WHERE patient_id = 1;

    UPDATE donor SET blood_type = 'B+', hla_profile = 'HLA-A02-A24-B07-B44-DR04-DR15' WHERE donor_id = 2;
    UPDATE patient SET blood_type = 'A+', hla_profile = 'HLA-A02-A24-B07-B44-DR04-DR15' WHERE patient_id = 2;

    -- 3-cycle:
    -- Pair 3: Donor 3 (A+) / Patient 3 (AB+) -> Needs B
    -- Pair 4: Donor 4 (B+) / Patient 4 (O+)  -> Needs A
    -- Pair 5: Donor 5 (O-) / Patient 5 (B+)  -> Needs O
    UPDATE donor SET blood_type = 'A+', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE donor_id = 3;
    UPDATE patient SET blood_type = 'B+', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE patient_id = 3;

    UPDATE donor SET blood_type = 'B+', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE donor_id = 4;
    UPDATE patient SET blood_type = 'O+', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE patient_id = 4;

    UPDATE donor SET blood_type = 'O-', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE donor_id = 5;
    UPDATE patient SET blood_type = 'A+', hla_profile = 'HLA-A01-A03-B08-B35-DR01-DR03' WHERE patient_id = 5;

    -- Insert paired donations
    INSERT INTO paired_donation (pair_id, donor_id, patient_id, registered_at, compatibility_status, is_active) VALUES
    (1, 1, 1, NOW() - INTERVAL '40 days', 'incompatible_blood', TRUE),
    (2, 2, 2, NOW() - INTERVAL '38 days', 'incompatible_blood', TRUE),
    (3, 3, 3, NOW() - INTERVAL '35 days', 'incompatible_blood', TRUE),
    (4, 4, 4, NOW() - INTERVAL '32 days', 'incompatible_blood', TRUE),
    (5, 5, 5, NOW() - INTERVAL '30 days', 'incompatible_blood', TRUE)
    ON CONFLICT (pair_id) DO UPDATE SET is_active = TRUE;

    -- Add additional pairs up to 25
    INSERT INTO paired_donation (pair_id, donor_id, patient_id, registered_at, compatibility_status, is_active)
    SELECT 
        idx,
        idx,
        idx,
        NOW() - (idx || ' days')::INTERVAL,
        CASE WHEN idx % 2 = 0 THEN 'incompatible_blood' ELSE 'incompatible_hla' END,
        TRUE
    FROM generate_series(6, 25) AS idx
    ON CONFLICT (pair_id) DO NOTHING;

    -- Ensure organ records exist for pairs
    INSERT INTO organ (pair_id, organ_no, organ_type, blood_type, hla_profile, status)
    SELECT 
        pd.pair_id,
        1,
        'kidney',
        d.blood_type,
        d.hla_profile,
        'available'
    FROM paired_donation pd
    JOIN donor d ON d.donor_id = pd.donor_id
    ON CONFLICT (pair_id, organ_no) DO NOTHING;
    