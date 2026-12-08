"""
Test Phase 1: Database Schema, Entities, Indexes, Partitioning, and Constraints
Mehrbarzin Rostami | 402405013
Shahid Bahonar University of Kerman
"""
import pytest

REQUIRED_TABLES = [
    "hospital",
    "medical_staff",
    "donor",
    "patient",
    "donation",
    "blood_unit",
    "transfusion",
    "paired_donation",
    "organ",
    "exchange_cycle",
    "cycle_membership",
    "allocation",
    "blood_type_compat",
    "hla_compat",
    "app_user",
    "audit_log"
]

def test_all_tables_exist(cursor):
    """Verify that all 13 core entities, reference tables, and support tables exist."""
    cursor.execute("""
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    """)
    existing_tables = {row[0] for row in cursor.fetchall()}
    for table in REQUIRED_TABLES:
        assert table in existing_tables, f"Missing required table: {table}"

def test_blood_type_compat_exact_64_rows(cursor):
    """Verify 8x8 = 64 blood compatibility combinations and key medical rules."""
    cursor.execute("SELECT COUNT(*) FROM blood_type_compat")
    count = cursor.fetchone()[0]
    assert count == 64, f"Expected 64 blood compatibility rows, got {count}"

    # O- is universal donor (gives to all 8 blood types)
    cursor.execute("SELECT COUNT(*) FROM blood_type_compat WHERE donor_type = 'O-' AND can_receive = TRUE")
    assert cursor.fetchone()[0] == 8, "O- must be compatible as donor for all 8 types"

    # AB+ is universal recipient (receives from all 8 blood types)
    cursor.execute("SELECT COUNT(*) FROM blood_type_compat WHERE recipient_type = 'AB+' AND can_receive = TRUE")
    assert cursor.fetchone()[0] == 8, "AB+ must be compatible as recipient for all 8 types"

    # Incompatible cases: O- cannot receive O+
    cursor.execute("SELECT can_receive FROM blood_type_compat WHERE recipient_type = 'O-' AND donor_type = 'O+'")
    assert cursor.fetchone()[0] is False, "O- cannot receive O+"

def test_hla_compat_data_loaded(cursor):
    """Verify HLA reference data is loaded."""
    cursor.execute("SELECT COUNT(*) FROM hla_compat")
    count = cursor.fetchone()[0]
    assert count > 0, "HLA compatibility table should not be empty"

def test_transfusion_partitioning(cursor):
    """Verify transfusion table is partitioned and partitions exist."""
    cursor.execute("""
        SELECT relispartition, relkind
        FROM pg_class
        WHERE relname = 'transfusion'
    """)
    res = cursor.fetchone()
    assert res is not None, "Transfusion table not found"
    # relkind 'p' means partitioned table in PostgreSQL
    assert res[1] == 'p', f"Transfusion must be partitioned (relkind 'p'), got {res[1]}"

    # Check that partitions exist
    cursor.execute("""
        SELECT COUNT(*)
        FROM pg_inherits
        JOIN pg_class parent ON pg_inherits.inhparent = parent.oid
        WHERE parent.relname = 'transfusion'
    """)
    partitions_count = cursor.fetchone()[0]
    assert partitions_count >= 12, f"Expected at least 12 monthly partitions, found {partitions_count}"

def test_key_indexes_exist(cursor):
    """Verify required indexes are created."""
    cursor.execute("""
        SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
    """)
    indexes = {row[0] for row in cursor.fetchall()}
    assert "idx_hospital_city" in indexes
    assert "idx_staff_hospital" in indexes
    assert "idx_donor_blood_type" in indexes
    assert "idx_patient_urgency" in indexes
    assert "idx_blood_unit_status_expiry" in indexes
    assert "idx_pair_active" in indexes
    assert "idx_cycle_status" in indexes
