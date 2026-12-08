"""
Concurrency and Serialization Tests for sp_book_transfusion
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
import asyncio
import pytest
import asyncpg
import os
import time

DB_HOST = os.getenv("PGHOST", "localhost")
DB_PORT = int(os.getenv("PGPORT", 5432))
DB_USER = os.getenv("PGUSER", "app")
DB_PASSWORD = os.getenv("PGPASSWORD", "app_secret")
TARGET_DB = os.getenv("PGDATABASE", "kidney_blood")

@pytest.mark.asyncio
async def test_concurrent_transfusions_fe_fo_atomic():
    """
    Test Section 14.2: Two concurrent tasks attempt to book transfusion for two patients
    needing AB- blood when only exactly ONE unit exists in the inventory.
    Thanks to FOR UPDATE SKIP LOCKED in sp_book_transfusion, exactly one transaction must
    succeed and the other must raise 'No compatible blood unit available'.
    """
    admin_conn = await asyncpg.connect(
        host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=TARGET_DB
    )

    import random
    code1 = f"{random.randint(1000000000, 9999999999)}"
    code2 = f"{random.randint(1000000000, 9999999999)}"
    code3 = f"{random.randint(1000000000, 9999999999)}"
    don_id = None

    try:
        # Create two patients needing AB- with unique 10-digit national codes
        p1 = await admin_conn.fetchval(f"""
            INSERT INTO patient (national_code, full_name, birth_date, gender, blood_type, urgency_level, hospital_id)
            VALUES ('{code1}', 'بیمار رقابتی اول', '1990-01-01', 'M', 'AB-', 3, 1)
            RETURNING patient_id
        """)
        p2 = await admin_conn.fetchval(f"""
            INSERT INTO patient (national_code, full_name, birth_date, gender, blood_type, urgency_level, hospital_id)
            VALUES ('{code2}', 'بیمار رقابتی دوم', '1992-01-01', 'F', 'AB-', 3, 1)
            RETURNING patient_id
        """)

        # Create a single donor and exactly ONE unit of AB-
        d_id = await admin_conn.fetchval(f"""
            INSERT INTO donor (national_code, full_name, birth_date, blood_type, contact_phone)
            VALUES ('{code3}', 'اهداکننده انحصاری', '1995-05-05', 'AB-', '09139999999')
            RETURNING donor_id
        """)

        don_id = await admin_conn.fetchval("""
            INSERT INTO donation (donor_id, hospital_id, staff_id, donation_type, screening_status)
            VALUES ($1, 1, 1, 'whole_blood', 'passed')
            RETURNING donation_id
        """, d_id)

        # Mark any other matching available units as reserved to isolate the single test unit
        await admin_conn.execute("""
            UPDATE blood_unit SET status = 'reserved' 
            WHERE blood_type IN ('AB-', 'O-', 'A-', 'B-') AND status = 'available'
        """)

        # Insert exactly ONE available unit
        await admin_conn.execute("""
            INSERT INTO blood_unit (donation_id, fraction_no, blood_type, volume_ml, collection_date, expiry_date, status)
            VALUES ($1, 1, 'AB-', 450, NOW(), NOW() + INTERVAL '20 days', 'available')
        """, don_id)

        # Concurrent task function
        async def try_book(patient_id):
            conn = await asyncpg.connect(
                host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=TARGET_DB
            )
            try:
                res = await conn.fetchval("CALL sp_book_transfusion($1, 1, NULL)", patient_id)
                return ("SUCCESS", res)
            except Exception as e:
                return ("FAILED", str(e))
            finally:
                await conn.close()

        # Run both simultaneously
        results = await asyncio.gather(try_book(p1), try_book(p2), return_exceptions=False)
        statuses = [r[0] for r in results]
        
        # Exactly one must succeed and one must fail
        assert statuses.count("SUCCESS") == 1, f"Expected exactly 1 success, got {results}"
        assert statuses.count("FAILED") == 1, f"Expected exactly 1 failure, got {results}"
        
        # Check failure message
        failed_res = next(r for r in results if r[0] == "FAILED")
        assert "No compatible blood unit available" in failed_res[1]

    finally:
        # Restore reserved units
        if don_id:
            await admin_conn.execute("""
                UPDATE blood_unit SET status = 'available' WHERE status = 'reserved' AND donation_id <> $1
            """, don_id)
        else:
            await admin_conn.execute("UPDATE blood_unit SET status = 'available' WHERE status = 'reserved'")
        await admin_conn.close()
