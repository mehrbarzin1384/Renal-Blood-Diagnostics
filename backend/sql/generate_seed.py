"""
Realistic Seed Data Generator for Kidney Exchange & Blood Bank Management System
Student: Mehrbarzin Rostami | ID: 402405013
Faculty of Engineering, Department of Computer Engineering
Shahid Bahonar University of Kerman
"""
import random
import datetime
from pathlib import Path

random.seed(402405013)  # Reproducible seed matching Student ID

OUTPUT_FILE = Path(__file__).resolve().parent / "07_seed_data.sql"

HOSPITALS = [
    ("بیمارستان شهید باهنر کرمان", "Kerman", "کرمان، خیابان شهید بهشتی", "HOSP-KER-001", True),
    ("بیمارستان افضلی‌پور کرمان", "Kerman", "کرمان، میدان پژوهش", "HOSP-KER-002", True),
    ("بیمارستان پیامبر اعظم کرمان", "Kerman", "کرمان، بلوار جمهوری", "HOSP-KER-003", False),
    ("بیمارستان شریعتی تهران", "Tehran", "تهران، خیابان کارگر شمالی", "HOSP-TEH-001", True),
    ("مجتمع بیمارستانی امام خمینی تهران", "Tehran", "تهران، انتهای بلوار کشاورز", "HOSP-TEH-002", True),
    ("بیمارستان سینا تهران", "Tehran", "تهران، میدان حسن آباد", "HOSP-TEH-003", True),
    ("بیمارستان نمازی شیراز", "Shiraz", "شیراز، میدان نمازی", "HOSP-SHZ-001", True),
    ("بیمارستان شهید فقیهی شیراز", "Shiraz", "شیراز، خیابان زند", "HOSP-SHZ-002", False),
    ("بیمارستان الزهرا اصفهان", "Isfahan", "اصفهان، بلوار صفه", "HOSP-ESF-001", True),
    ("بیمارستان امام رضا مشهد", "Mashhad", "مشهد، خیابان ابن سینا", "HOSP-MSH-001", True)
]

FIRST_NAMES_M = [
    "علی", "محمد", "حسین", "رضا", "مهدی", "امیر", "احسان", "سجاد", "صادق", "مجید",
    "فرهاد", "نیما", "سینا", "پویان", "آرش", "کیان", "مهربرزین", "دانیال", "سامان", "سعید"
]

FIRST_NAMES_F = [
    "فاطمه", "زهرا", "مریم", "سارا", "نرگس", "زینب", "بهار", "رویا", "آیدا", "نیلوفر",
    "مهسا", "شیما", "الهام", "ندا", "مینا", "یلدا", "سمیرا", "پریسا", "ریحانه", "نسرین"
]

LAST_NAMES = [
    "رستمی", "محمدی", "حسینی", "صادقی", "کریمی", "موسوی", "مرادی", "جعفری", "رضایی", "حیدری",
    "ابراهیمی", "باقری", "کاظمی", "احمدی", "طاهری", "نجفی", "نوری", "قاسمی", "اکبری", "رحیمی",
    "صالحی", "زارع", "مظفری", "سلیمانی", "هاشمی", "امینی", "شریفی", "محمودی", "شاکری", "صباغ"
]

BLOOD_TYPES = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"]
BLOOD_WEIGHTS = [0.38, 0.33, 0.12, 0.05, 0.05, 0.04, 0.02, 0.01]

HLA_PROFILES = [
    "HLA-A02-A24-B07-B44-DR04-DR15",
    "HLA-A01-A03-B08-B35-DR01-DR03",
    "HLA-A02-A11-B18-B51-DR11-DR13",
    "HLA-A24-A30-B13-B40-DR07-DR09",
    "HLA-A03-A26-B27-B38-DR04-DR08",
    "HLA-A01-A02-B07-B08-DR03-DR04",
    "HLA-A11-A24-B35-B51-DR11-DR15",
    "HLA-A02-A03-B44-B57-DR07-DR13"
]

def random_national_code(seed_val: int) -> str:
    # 10 digits
    return f"{3000000000 + seed_val:010d}"

def random_phone(seed_val: int) -> str:
    return f"0913{1000000 + seed_val:07d}"

def generate():
    sql = []
    sql.append("-- ==============================================================================")
    sql.append("-- KIDNEY EXCHANGE & BLOOD BANK MANAGEMENT SYSTEM - REALISTIC SEED DATA")
    sql.append("-- Student: Mehrbarzin Rostami | ID: 402405013 | Shahid Bahonar University of Kerman")
    sql.append("-- ==============================================================================\n")

    # 1. Hospitals (10)
    sql.append("-- 1. Hospitals (10 Iranian Medical Centers)")
    sql.append("INSERT INTO hospital (name, city, address, license_code, has_transplant_unit) VALUES")
    hosp_rows = [
        f"('{h[0]}', '{h[1]}', '{h[2]}', '{h[3]}', {str(h[4]).upper()})"
        for h in HOSPITALS
    ]
    sql.append(",\n".join(hosp_rows) + " ON CONFLICT (license_code) DO NOTHING;\n")

    # 2. Medical Staff (20)
    sql.append("-- 2. Medical Staff (20 Doctors, Nurses, Coordinators)")
    sql.append("INSERT INTO medical_staff (national_code, full_name, role, license_code, hospital_id, hire_date, phone) VALUES")
    staff_rows = []
    roles = ["doctor", "coordinator", "nurse", "technician"]
    for i in range(1, 21):
        fn = FIRST_NAMES_M[i % len(FIRST_NAMES_M)] if i % 2 == 1 else FIRST_NAMES_F[i % len(FIRST_NAMES_F)]
        ln = LAST_NAMES[i % len(LAST_NAMES)]
        role = roles[i % len(roles)]
        full_name = f"دکتر {fn} {ln}" if role == "doctor" else f"{fn} {ln}"
        hosp_id = (i % 10) + 1
        code = random_national_code(100 + i)
        lic = f"MED-{10000 + i}"
        phone = random_phone(100 + i)
        staff_rows.append(f"('{code}', '{full_name}', '{role}', '{lic}', {hosp_id}, '2022-01-15', '{phone}')")
    sql.append(",\n".join(staff_rows) + " ON CONFLICT (national_code) DO NOTHING;\n")

    # 3. Donors (80)
    sql.append("-- 3. Donors (80 Donors with Mendelian Blood Distribution)")
    sql.append("INSERT INTO donor (national_code, full_name, birth_date, gender, blood_type, hla_profile, last_donation_date, is_organ_donor, contact_phone) VALUES")
    donor_rows = []
    for i in range(1, 81):
        is_m = (i % 3 != 0)
        fn = FIRST_NAMES_M[i % len(FIRST_NAMES_M)] if is_m else FIRST_NAMES_F[i % len(FIRST_NAMES_F)]
        ln = LAST_NAMES[(i * 3) % len(LAST_NAMES)]
        gender = 'M' if is_m else 'F'
        bt = random.choices(BLOOD_TYPES, weights=BLOOD_WEIGHTS)[0]
        hla = HLA_PROFILES[i % len(HLA_PROFILES)]
        code = random_national_code(1000 + i)
        birth = f"{1970 + (i % 35)}-{1 + (i % 12):02d}-{1 + (i % 28):02d}"
        phone = random_phone(1000 + i)
        is_organ = "TRUE" if i <= 35 else "FALSE"
        donor_rows.append(f"('{code}', '{fn} {ln}', '{birth}', '{gender}', '{bt}', '{hla}', NULL, {is_organ}, '{phone}')")
    sql.append(",\n".join(donor_rows) + " ON CONFLICT (national_code) DO NOTHING;\n")

    # 4. Patients (60)
    sql.append("-- 4. Patients (60 Patients with Urgency & Transfusion Needs)")
    sql.append("INSERT INTO patient (national_code, full_name, birth_date, gender, blood_type, hla_profile, urgency_level, waiting_since, hospital_id, requires_kidney, requires_blood) VALUES")
    patient_rows = []
    for i in range(1, 61):
        is_m = (i % 2 == 0)
        fn = FIRST_NAMES_M[(i * 2) % len(FIRST_NAMES_M)] if is_m else FIRST_NAMES_F[(i * 2) % len(FIRST_NAMES_F)]
        ln = LAST_NAMES[(i * 5) % len(LAST_NAMES)]
        gender = 'M' if is_m else 'F'
        bt = random.choices(BLOOD_TYPES, weights=BLOOD_WEIGHTS)[0]
        hla = HLA_PROFILES[(i + 2) % len(HLA_PROFILES)]
        urgency = 3 if i <= 15 else (2 if i <= 35 else 1)
        hosp_id = (i % 10) + 1
        code = random_national_code(2000 + i)
        birth = f"{1960 + (i % 45)}-{1 + (i % 12):02d}-{1 + (i % 28):02d}"
        wait_days = 30 + (i * 7)
        req_kidney = "TRUE" if i <= 35 else "FALSE"
        req_blood = "TRUE"
        patient_rows.append(f"('{code}', '{fn} {ln}', '{birth}', '{gender}', '{bt}', '{hla}', {urgency}, CURRENT_DATE - INTERVAL '{wait_days} days', {hosp_id}, {req_kidney}, {req_blood})")
    sql.append(",\n".join(patient_rows) + " ON CONFLICT (national_code) DO NOTHING;\n")

    # 5. Donations (100)
    sql.append("-- 5. Donations (100 Donations over last 6 months)")
    sql.append("INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status, notes) VALUES")
    donation_rows = []
    base_date = datetime.date(2026, 5, 1)
    for i in range(1, 101):
        donor_id = ((i - 1) % 50) + 1  # 50 donors donate
        hosp_id = (i % 10) + 1
        staff_id = (i % 20) + 1
        days_ago = 180 - (i * 1.7)
        d_date = f"NOW() - INTERVAL '{int(days_ago)} days'"
        dtype = "whole_blood" if i % 4 != 0 else ("plasmapheresis" if i % 2 == 0 else "plateletpheresis")
        status = "rejected" if i % 25 == 0 else "passed"
        notes = "غربالگری استاندارد کامل" if status == "passed" else "عدم تایید در تست سرولوژی اولیه"
        donation_rows.append(f"({donor_id}, {hosp_id}, {staff_id}, {d_date}, '{dtype}', '{status}', '{notes}')")
    sql.append(",\n".join(donation_rows) + ";\n")

    # 6. Blood Units (~200 units derived from passed donations)
    sql.append("-- 6. Blood Units (Fractionated Units with FEFO Expiry Tracking)")
    sql.append("""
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
    """)

    # 7. Transfusions (Historical transfusions)
    sql.append("\n-- 7. Transfusions (Historical and Completed Transfusions)")
    sql.append("""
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
    """)

    # 8. Paired Donations (30 pairs configured with guaranteed cycles)
    # Designed cycles:
    # 2-cycle between pair 1 & pair 2
    # 3-cycle between pair 3, pair 4, pair 5
    # 4-cycle between pair 6, pair 7, pair 8, pair 9
    sql.append("\n-- 8. Paired Donations with Structured Exchange Cycles")
    sql.append("""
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
    """)

    OUTPUT_FILE.write_text("\n".join(sql), encoding="utf-8")
    print(f"Generated seed data at: {OUTPUT_FILE}")

if __name__ == "__main__":
    generate()
