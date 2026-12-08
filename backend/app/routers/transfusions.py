"""
Transfusions Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import TransfusionBookRequest, TransfusionResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/transfusions", tags=["Transfusions"])

@router.get("", response_model=List[TransfusionResponse])
async def list_transfusions(
    patient_id: Optional[int] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT t.transfusion_id, t.blood_unit_donation_id, t.blood_unit_fraction_no,
               t.patient_id, t.staff_id, t.transfusion_time, t.volume_transfused,
               t.reaction, t.reaction_notes, bu.blood_type, p.full_name as patient_name
        FROM transfusion t
        JOIN blood_unit bu ON bu.donation_id = t.blood_unit_donation_id AND bu.fraction_no = t.blood_unit_fraction_no
        JOIN patient p ON p.patient_id = t.patient_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if patient_id:
        sql += " AND t.patient_id = :pid"
        params["pid"] = patient_id
    
    sql += " ORDER BY t.transfusion_time DESC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [TransfusionResponse(**dict(r)) for r in res.mappings().all()]

@router.post("", status_code=status.HTTP_201_CREATED)
async def book_transfusion(
    req: TransfusionBookRequest,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor"))
):
    """
    Atomic FEFO Transfusion Booking:
    Calls Stored Procedure sp_book_transfusion which locks matching unit via FOR UPDATE SKIP LOCKED
    and executes validation triggers.
    """
    try:
        await db.execute(
            text("CALL sp_book_transfusion(:pid, :sid, NULL)"),
            {"pid": req.patient_id, "sid": req.staff_id}
        )
        await db.commit()
        return {
            "message": "Blood unit reserved and allocated atomically via FEFO.",
            "patient_id": req.patient_id
        }
    except Exception as e:
        await db.rollback()
        raw = str(getattr(e, "orig", e))
        clean_msg = raw.split("\n")[0].replace("asyncpg.exceptions.RaiseException:", "").strip()
        raise HTTPException(
            status_code=400,
            detail=clean_msg or "Failed to book compatible blood unit."
        )
