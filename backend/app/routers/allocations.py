"""
Organ Allocations Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import AllocationResponse, AllocationUpdate
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/allocations", tags=["Allocations"])

@router.get("", response_model=List[AllocationResponse])
async def list_allocations(
    surgery_status: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT a.allocation_id, a.cycle_id, a.organ_pair_id, a.organ_no,
               a.recipient_patient_id, a.allocated_at, a.transplant_date,
               a.surgery_status,
               dn.full_name as donor_name,
               pt.full_name as recipient_name
        FROM allocation a
        JOIN paired_donation pd ON pd.pair_id = a.organ_pair_id
        JOIN donor dn ON dn.donor_id = pd.donor_id
        JOIN patient pt ON pt.patient_id = a.recipient_patient_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if surgery_status:
        sql += " AND a.surgery_status = :st"
        params["st"] = surgery_status
    
    sql += " ORDER BY a.allocation_id DESC LIMIT :limit OFFSET :offset"
    res = await db.execute(text(sql), params)
    return [AllocationResponse(**dict(r)) for r in res.mappings().all()]

@router.patch("/{allocation_id}", response_model=AllocationResponse)
async def update_allocation_status(
    allocation_id: int,
    req: AllocationUpdate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor"))
):
    updates = req.model_dump(exclude_unset=True)
    set_clauses = [f"{k} = :{k}" for k in updates.keys()]
    sql = f"""
        UPDATE allocation SET {', '.join(set_clauses)}
        WHERE allocation_id = :id
        RETURNING allocation_id, cycle_id, organ_pair_id, organ_no,
                  recipient_patient_id, allocated_at, transplant_date, surgery_status
    """
    updates["id"] = allocation_id
    res = await db.execute(text(sql), updates)
    await db.commit()
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="تخصیص یافت نشد")
    
    # If completed, update organ status to 'transplanted'
    if req.surgery_status == "completed":
        await db.execute(text("""
            UPDATE organ SET status = 'transplanted'
            WHERE pair_id = :pid AND organ_no = :ono
        """), {"pid": row["organ_pair_id"], "ono": row["organ_no"]})
        await db.commit()

    return await get_allocation_by_id(allocation_id, db)

async def get_allocation_by_id(allocation_id: int, db: AsyncSession):
    sql = """
        SELECT a.allocation_id, a.cycle_id, a.organ_pair_id, a.organ_no,
               a.recipient_patient_id, a.allocated_at, a.transplant_date,
               a.surgery_status,
               dn.full_name as donor_name,
               pt.full_name as recipient_name
        FROM allocation a
        JOIN paired_donation pd ON pd.pair_id = a.organ_pair_id
        JOIN donor dn ON dn.donor_id = pd.donor_id
        JOIN patient pt ON pt.patient_id = a.recipient_patient_id
        WHERE a.allocation_id = :id
    """
    res = await db.execute(text(sql), {"id": allocation_id})
    row = res.mappings().first()
    return AllocationResponse(**dict(row))
