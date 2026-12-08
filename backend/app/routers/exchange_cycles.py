"""
Kidney Exchange Cycles Router (Roth & Shapley Algorithm)
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import CycleDetectedItem, CandidateCycleResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/cycles", tags=["Exchange Cycles (Kidney Exchange)"])

@router.post("/detect", response_model=List[CycleDetectedItem])
async def detect_cycles(
    max_size: int = Query(4, ge=2, le=5),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    """
    Runs fn_find_exchange_cycles entirely in PostgreSQL using Recursive CTE.
    Returns detected exchange cycles without persisting them.
    """
    query = text("SELECT cycle_path, cycle_length, total_urgency FROM fn_find_exchange_cycles(:max_size)")
    res = await db.execute(query, {"max_size": max_size})
    rows = res.mappings().all()
    return [CycleDetectedItem(**dict(r)) for r in rows]

@router.post("/generate")
async def generate_top_cycles(
    max_cycles: int = Query(10, ge=1, le=50),
    max_size: int = Query(4, ge=2, le=5),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    """
    Executes sp_materialize_top_cycles to score and insert candidate cycles into
    exchange_cycle and cycle_membership tables.
    """
    await db.execute(
        text("CALL sp_materialize_top_cycles(:mc, :ms)"),
        {"mc": max_cycles, "ms": max_size}
    )
    await db.commit()

    # Query back the newly materialized candidate cycles
    res = await db.execute(text("SELECT COUNT(*) FROM exchange_cycle WHERE status = 'candidate'"))
    count = res.scalar()
    return {"message": f"تعداد {count} چرخه برتر با موفقیت شناسایی و ثبت شدند", "count": count}

@router.get("", response_model=List[CandidateCycleResponse])
async def list_candidate_cycles(
    status_filter: Optional[str] = Query("candidate"),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    """Retrieves cycles from View v_candidate_cycles."""
    sql = """
        SELECT cycle_id, cycle_size, total_survival_score, status, created_at,
               pair_ids, patient_names, donor_names, patient_blood_types, donor_blood_types
        FROM v_candidate_cycles
        WHERE 1=1
    """
    params = {}
    if status_filter:
        sql += " AND status = :st"
        params["st"] = status_filter
    
    sql += " ORDER BY total_survival_score DESC, cycle_size ASC"
    res = await db.execute(text(sql), params)
    return [CandidateCycleResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/{cycle_id}")
async def get_cycle_detail(
    cycle_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    """
    Returns full details of an exchange cycle including member pairs and formatted
    nodes/edges for frontend circular flow rendering (React Flow / D3).
    """
    cycle_res = await db.execute(
        text("SELECT cycle_id, cycle_size, total_survival_score, status, created_at, notes FROM exchange_cycle WHERE cycle_id = :cid"),
        {"cid": cycle_id}
    )
    cycle = cycle_res.mappings().first()
    if not cycle:
        raise HTTPException(status_code=404, detail="چرخه مبادله یافت نشد")
    
    # Retrieve members in sequential order
    members_res = await db.execute(text("""
        SELECT cm.position, cm.pair_id,
               d.donor_id, d.full_name as donor_name, d.blood_type as donor_blood_type, d.hla_profile as donor_hla,
               p.patient_id, p.full_name as patient_name, p.blood_type as patient_blood_type, p.hla_profile as patient_hla,
               p.urgency_level, h.name as hospital_name
        FROM cycle_membership cm
        JOIN paired_donation pd ON pd.pair_id = cm.pair_id
        JOIN donor d ON d.donor_id = pd.donor_id
        JOIN patient p ON p.patient_id = pd.patient_id
        JOIN hospital h ON h.hospital_id = p.hospital_id
        WHERE cm.cycle_id = :cid
        ORDER BY cm.position ASC
    """), {"cid": cycle_id})
    members = [dict(m) for m in members_res.mappings().all()]

    # Format graph nodes and circular donation edges
    nodes = []
    edges = []
    n = len(members)
    for idx, m in enumerate(members):
        nodes.append({
            "id": f"pair-{m['pair_id']}",
            "position_index": m["position"],
            "pair_id": m["pair_id"],
            "donor": {"name": m["donor_name"], "blood_type": m["donor_blood_type"], "hla": m["donor_hla"]},
            "patient": {"name": m["patient_name"], "blood_type": m["patient_blood_type"], "hla": m["patient_hla"], "urgency": m["urgency_level"]},
            "hospital": m["hospital_name"]
        })
        
        # Edge: donor of current position donates to patient of next position
        next_idx = (idx + 1) % n
        edges.append({
            "id": f"edge-{m['pair_id']}-to-{members[next_idx]['pair_id']}",
            "source": f"pair-{m['pair_id']}",
            "target": f"pair-{members[next_idx]['pair_id']}",
            "donor_name": m["donor_name"],
            "recipient_patient": members[next_idx]["patient_name"],
            "blood_type": m["donor_blood_type"]
        })

    return {
        "cycle": dict(cycle),
        "members": members,
        "graph": {
            "nodes": nodes,
            "edges": edges
        }
    }

@router.post("/{cycle_id}/accept")
async def accept_cycle(
    cycle_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    """
    Converts candidate cycle to 'active', updates paired_donation to inactive,
    and inserts planned kidney allocations.
    """
    try:
        await db.execute(text("CALL sp_accept_cycle(:cid)"), {"cid": cycle_id})
        await db.commit()
        return {"message": f"چرخه مبادله {cycle_id} با موفقیت تایید و پیوندها تخصیص داده شدند", "cycle_id": cycle_id}
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=400, detail=f"خطا در پذیرش چرخه: {str(e)}")

@router.post("/{cycle_id}/reject")
async def reject_cycle(
    cycle_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    await db.execute(text("UPDATE exchange_cycle SET status = 'failed' WHERE cycle_id = :cid"), {"cid": cycle_id})
    await db.commit()
    return {"message": f"Cycle #{cycle_id} marked as rejected", "cycle_id": cycle_id}

@router.post("/{cycle_id}/complete")
async def complete_cycle(
    cycle_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    await db.execute(text("UPDATE exchange_cycle SET status = 'completed' WHERE cycle_id = :cid"), {"cid": cycle_id})
    await db.execute(
        text("UPDATE allocation SET surgery_status = 'completed', transplant_date = COALESCE(transplant_date, CURRENT_DATE) WHERE cycle_id = :cid AND surgery_status = 'scheduled'"),
        {"cid": cycle_id}
    )
    await db.commit()
    return {"message": f"Cycle #{cycle_id} marked as completed", "cycle_id": cycle_id}
