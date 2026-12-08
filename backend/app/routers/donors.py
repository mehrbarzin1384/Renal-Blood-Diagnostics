"""
Donors Management Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import DonorCreate, DonorUpdate, DonorResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/donors", tags=["Donors"])

@router.get("", response_model=List[DonorResponse])
async def list_donors(
    blood_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT donor_id, national_code, full_name, birth_date, gender, blood_type,
               hla_profile, last_donation_date, is_organ_donor, contact_phone, created_at
        FROM donor
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if blood_type:
        sql += " AND blood_type = :bt"
        params["bt"] = blood_type
    if search:
        sql += " AND (full_name ILIKE :q OR national_code LIKE :q)"
        params["q"] = f"%{search}%"
    
    sql += " ORDER BY donor_id DESC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [DonorResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/{donor_id}")
async def get_donor(
    donor_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(
        text("SELECT * FROM donor WHERE donor_id = :id"),
        {"id": donor_id}
    )
    donor = res.mappings().first()
    if not donor:
        raise HTTPException(status_code=404, detail="اهداکننده یافت نشد")
    
    # Also fetch donation history
    history_res = await db.execute(
        text("""
            SELECT d.donation_id, d.donation_date, d.donation_type, d.screening_status,
                   h.name as hospital_name
            FROM donation d
            JOIN hospital h ON h.hospital_id = d.hospital_id
            WHERE d.donor_id = :id
            ORDER BY d.donation_date DESC
        """),
        {"id": donor_id}
    )
    history = [dict(h) for h in history_res.mappings().all()]
    
    out = dict(donor)
    out["donation_history"] = history
    return out

@router.post("", response_model=DonorResponse, status_code=status.HTTP_201_CREATED)
async def create_donor(
    req: DonorCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "nurse", "doctor"))
):
    query = text("""
        INSERT INTO donor (national_code, full_name, birth_date, gender, blood_type, hla_profile, is_organ_donor, contact_phone)
        VALUES (:national_code, :full_name, :birth_date, :gender, :blood_type, :hla_profile, :is_organ_donor, :contact_phone)
        RETURNING donor_id, national_code, full_name, birth_date, gender, blood_type, hla_profile, last_donation_date, is_organ_donor, contact_phone, created_at
    """)
    res = await db.execute(query, req.model_dump())
    await db.commit()
    return DonorResponse(**dict(res.mappings().first()))

@router.patch("/{donor_id}", response_model=DonorResponse)
async def update_donor(
    donor_id: int,
    req: DonorUpdate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    updates = req.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="هیچ داده‌ای برای به‌روزرسانی ارسال نشده است")
    
    set_clauses = [f"{k} = :{k}" for k in updates.keys()]
    sql = f"""
        UPDATE donor SET {', '.join(set_clauses)}
        WHERE donor_id = :donor_id
        RETURNING donor_id, national_code, full_name, birth_date, gender, blood_type, hla_profile, last_donation_date, is_organ_donor, contact_phone, created_at
    """
    updates["donor_id"] = donor_id
    res = await db.execute(text(sql), updates)
    await db.commit()
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="اهداکننده یافت نشد")
    return DonorResponse(**dict(row))
