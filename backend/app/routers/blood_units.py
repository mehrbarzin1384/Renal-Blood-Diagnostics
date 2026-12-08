"""
Blood Units and Inventory Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import BloodUnitResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(tags=["Blood Units & Inventory"])

@router.get("/blood-units", response_model=List[BloodUnitResponse])
async def list_blood_units(
    status: Optional[str] = Query(None),
    blood_type: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT bu.donation_id, bu.fraction_no, bu.blood_type, bu.volume_ml,
               bu.collection_date, bu.expiry_date, bu.status, h.name as hospital_name
        FROM blood_unit bu
        JOIN donation d ON d.donation_id = bu.donation_id
        JOIN hospital h ON h.hospital_id = d.hospital_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if status:
        sql += " AND bu.status = :st"
        params["st"] = status
    if blood_type:
        sql += " AND bu.blood_type = :bt"
        params["bt"] = blood_type
    
    sql += " ORDER BY bu.expiry_date ASC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [BloodUnitResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/inventory")
async def get_inventory(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    """Fetch current available inventory from Materialized View mv_blood_inventory."""
    sql = """
        SELECT hospital_id, hospital_name, blood_type, units_available,
               earliest_expiry, total_volume_ml
        FROM mv_blood_inventory
        ORDER BY hospital_name ASC, blood_type ASC
    """
    res = await db.execute(text(sql))
    return [dict(r) for r in res.mappings().all()]

@router.post("/blood-units/{donation_id}/{fraction_no}/reserve")
async def reserve_blood_unit(
    donation_id: int,
    fraction_no: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor"))
):
    query = text("""
        UPDATE blood_unit 
        SET status = 'reserved'
        WHERE donation_id = :did AND fraction_no = :fno AND status = 'available'
        RETURNING donation_id, fraction_no, status
    """)
    res = await db.execute(query, {"did": donation_id, "fno": fraction_no})
    await db.commit()
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=400, detail="واحد خونی موجود نیست یا قبلاً رزرو/مصرف شده است")
    return {"message": "واحد خونی با موفقیت رزرو شد", "unit": dict(row)}

@router.post("/blood-units/{donation_id}/{fraction_no}/recall")
async def recall_blood_unit(
    donation_id: int,
    fraction_no: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    query = text("""
        UPDATE blood_unit 
        SET status = 'recalled'
        WHERE donation_id = :did AND fraction_no = :fno
        RETURNING donation_id, fraction_no, status
    """)
    res = await db.execute(query, {"did": donation_id, "fno": fraction_no})
    await db.commit()
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="واحد خونی یافت نشد")
    return {"message": "واحد خونی فراخوان (Recall) شد", "unit": dict(row)}
