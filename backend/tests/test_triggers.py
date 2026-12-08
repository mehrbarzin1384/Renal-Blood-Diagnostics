"""
Test Database Triggers and Constraints
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
import random
import pytest
import psycopg

def rand_nc():
    return f"{random.randint(1000000000, 9999999999)}"

def test_donation_interval_trigger_enforces_56_days(cursor, db_conn):
    """Trigger 4.1: Whole blood donations must be separated by at least 56 days."""
    nc = rand_nc()
    cursor.execute("""
        INSERT INTO donor (national_code, full_name, birth_date, blood_type, contact_phone)
        VALUES (%s, 'اهداکننده تست فواصل', '1995-01-01', 'O+', '09138888881')
        RETURNING donor_id
    """, (nc,))
    d_id = cursor.fetchone()[0]

    # First donation on day 0
    cursor.execute("""
        INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status)
        VALUES (%s, 1, 1, '2026-01-01 10:00:00+00', 'whole_blood', 'passed')
    """, (d_id,))
    
    # Attempt second donation only 20 days later (violates 56-day rule)
    with pytest.raises(psycopg.errors.RaiseException) as excinfo:
        cursor.execute("""
            INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status)
            VALUES (%s, 1, 1, '2026-01-21 10:00:00+00', 'whole_blood', 'passed')
        """, (d_id,))
    assert "within last 8 weeks (56 days)" in str(excinfo.value)

def test_donor_last_donation_date_trigger(cursor):
    """Trigger 4.2: Automatically updates donor last_donation_date upon new donation."""
    nc = rand_nc()
    cursor.execute("""
        INSERT INTO donor (national_code, full_name, birth_date, blood_type, contact_phone)
        VALUES (%s, 'اهداکننده تست آخرین تاریخ', '1995-02-02', 'O+', '09138888882')
        RETURNING donor_id
    """, (nc,))
    d_id = cursor.fetchone()[0]

    cursor.execute("""
        INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status)
        VALUES (%s, 1, 1, '2026-08-15 12:00:00+00', 'plasmapheresis', 'passed')
    """, (d_id,))
    cursor.execute("SELECT last_donation_date FROM donor WHERE donor_id = %s", (d_id,))
    last_date = cursor.fetchone()[0]
    assert str(last_date) == "2026-08-15"

def test_transfusion_blocks_incompatible_blood(cursor):
    """Trigger 4.4: Blood type compatibility check raises exception on incompatible transfusion."""
    nc = rand_nc()
    cursor.execute("""
        INSERT INTO donor (national_code, full_name, birth_date, blood_type, contact_phone)
        VALUES (%s, 'اهداکننده تست ناسازگاری', '1995-03-03', 'A+', '09138888883')
        RETURNING donor_id
    """, (nc,))
    d_id = cursor.fetchone()[0]

    cursor.execute("""
        INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status)
        VALUES (%s, 1, 1, NOW(), 'whole_blood', 'passed')
        RETURNING donation_id
    """, (d_id,))
    don_id = cursor.fetchone()[0]
    
    cursor.execute("""
        INSERT INTO blood_unit (donation_id, fraction_no, blood_type, volume_ml, collection_date, expiry_date, status)
        VALUES (%s, 1, 'A+', 250, NOW(), NOW() + INTERVAL '30 days', 'available')
    """, (don_id,))

    # Patient 1 has blood type B+ (incompatible with A+ red blood cells)
    with pytest.raises(psycopg.errors.RaiseException) as excinfo:
        cursor.execute("""
            INSERT INTO transfusion (blood_unit_donation_id, blood_unit_fraction_no, patient_id, staff_id, volume_transfused)
            VALUES (%s, 1, 1, 1, 250)
        """, (don_id,))
    assert "incompatible" in str(excinfo.value).lower()

def test_transfusion_blocks_expired_unit(cursor):
    """Trigger 4.3: Blocks transfusion if blood unit is expired."""
    nc = rand_nc()
    cursor.execute("""
        INSERT INTO donor (national_code, full_name, birth_date, blood_type, contact_phone)
        VALUES (%s, 'اهداکننده خون منقضی', '1995-04-04', 'O-', '09138888884')
        RETURNING donor_id
    """, (nc,))
    d_id = cursor.fetchone()[0]

    cursor.execute("""
        INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status)
        VALUES (%s, 1, 1, NOW() - INTERVAL '50 days', 'whole_blood', 'passed')
        RETURNING donation_id
    """, (d_id,))
    don_id = cursor.fetchone()[0]
    
    # Blood unit expired 15 days ago
    cursor.execute("""
        INSERT INTO blood_unit (donation_id, fraction_no, blood_type, volume_ml, collection_date, expiry_date, status)
        VALUES (%s, 1, 'O-', 250, NOW() - INTERVAL '50 days', NOW() - INTERVAL '15 days', 'available')
    """, (don_id,))

    with pytest.raises(psycopg.errors.RaiseException) as excinfo:
        cursor.execute("""
            INSERT INTO transfusion (blood_unit_donation_id, blood_unit_fraction_no, patient_id, staff_id, volume_transfused)
            VALUES (%s, 1, 1, 1, 250)
        """, (don_id,))
    assert "expired" in str(excinfo.value).lower()

def test_audit_log_records_changes(cursor):
    """Trigger 4.5: Audit trigger logs INSERT/UPDATE operations."""
    cursor.execute("SELECT COUNT(*) FROM audit_log WHERE table_name = 'donation'")
    cnt = cursor.fetchone()[0]
    assert cnt > 0, "Audit log should have recorded donation operations"
