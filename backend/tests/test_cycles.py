"""
Test Kidney Exchange Cycle Detection Algorithm
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
import pytest

@pytest.fixture(autouse=True)
def setup_active_pairs(cursor):
    """Ensure all seed pairs are active before running cycle detection tests."""
    cursor.execute("DELETE FROM allocation")
    cursor.execute("DELETE FROM exchange_cycle")
    cursor.execute("UPDATE paired_donation SET is_active = TRUE")

def test_find_exchange_cycles_returns_valid_cycles(cursor):
    """Verify fn_find_exchange_cycles returns valid directed cycles matching Roth & Shapley algorithm."""
    cursor.execute("""
        SELECT cycle_path, cycle_length, total_urgency 
        FROM fn_find_exchange_cycles(4)
    """)
    cycles = cursor.fetchall()
    assert len(cycles) > 0, "Expected exchange cycles to be detected"

    for path, length, urgency in cycles:
        # Check cycle length constraints
        assert 2 <= length <= 4, f"Cycle length {length} out of bounds [2, 4]"
        assert len(path) == length, f"Path array length {len(path)} does not match length {length}"
        # Start pair must be strictly the minimum in the path to avoid permutations
        assert path[0] == min(path), f"Cycle path {path} must start with minimum pair ID"
        # Total urgency must be positive
        assert urgency > 0

def test_2_cycle_exists(cursor):
    """Ensure at least one 2-cycle is found."""
    cursor.execute("""
        SELECT cycle_path FROM fn_find_exchange_cycles(2)
        WHERE cycle_length = 2
    """)
    rows = cursor.fetchall()
    assert len(rows) > 0, "Expected at least one 2-cycle"

def test_sp_materialize_and_accept_cycle(cursor, db_conn):
    """Verify materialization of candidate cycles and transactional acceptance."""
    cursor.execute("CALL sp_materialize_top_cycles(3, 4)")
    
    cursor.execute("SELECT cycle_id, cycle_size, status FROM exchange_cycle WHERE status = 'candidate' LIMIT 1")
    cand = cursor.fetchone()
    assert cand is not None, "Candidate cycle should be materialized"
    c_id, size, status = cand
    assert status == "candidate"

    # Accept the cycle
    cursor.execute("CALL sp_accept_cycle(%s)", (c_id,))

    # Verify status changed to active
    cursor.execute("SELECT status FROM exchange_cycle WHERE cycle_id = %s", (c_id,))
    assert cursor.fetchone()[0] == "active"

    # Verify allocations created
    cursor.execute("SELECT COUNT(*) FROM allocation WHERE cycle_id = %s", (c_id,))
    alloc_count = cursor.fetchone()[0]
    assert alloc_count == size, f"Expected {size} allocations for cycle, found {alloc_count}"
