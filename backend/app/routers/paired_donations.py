"""
Paired Donations Router (Kidney Pairs)
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import PairedDonationCreate, PairedDonationResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/pairs", tags=["Paired Donations"])

@router.get("", response_model=List[PairedDonationResponse])
async def list_pairs(
    active: Optional[bool] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT pd.pair_id, pd.donor_id, pd.patient_id, pd.registered_at,
               pd.compatibility_status, pd.is_active,
               d.full_name as donor_name, p.full_name as patient_name,
               d.blood_type as donor_blood_type, p.blood_type as patient_blood_type
        FROM paired_donation pd
        JOIN donor d ON d.donor_id = pd.donor_id
        JOIN patient p ON p.patient_id = pd.patient_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if active is not None:
        sql += " AND pd.is_active = :active"
        params["active"] = active
    
    sql += " ORDER BY pd.pair_id ASC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [PairedDonationResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/{pair_id}", response_model=PairedDonationResponse)
async def get_pair(
    pair_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT pd.pair_id, pd.donor_id, pd.patient_id, pd.registered_at,
               pd.compatibility_status, pd.is_active,
               d.full_name as donor_name, p.full_name as patient_name,
               d.blood_type as donor_blood_type, p.blood_type as patient_blood_type
        FROM paired_donation pd
        JOIN donor d ON d.donor_id = pd.donor_id
        JOIN patient p ON p.patient_id = pd.patient_id
        WHERE pd.pair_id = :id
    """
    res = await db.execute(text(sql), {"id": pair_id})
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="زوج اهدایی یافت نشد")
    return PairedDonationResponse(**dict(row))

@router.post("", response_model=PairedDonationResponse, status_code=status.HTTP_201_CREATED)
async def create_pair(
    req: PairedDonationCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    query = text("""
        INSERT INTO paired_donation (donor_id, patient_id, compatibility_status, is_active)
        VALUES (:donor_id, :patient_id, :compatibility_status, TRUE)
        RETURNING pair_id, donor_id, patient_id, registered_at, compatibility_status, is_active
    """)
    res = await db.execute(query, req.model_dump())
    new_pair = dict(res.mappings().first())

    # Create associated organ
    donor_info = await db.execute(text("SELECT blood_type, hla_profile FROM donor WHERE donor_id = :did"), {"did": req.donor_id})
    d_row = donor_info.mappings().first()
    if d_row:
        await db.execute(text("""
            INSERT INTO organ (pair_id, organ_no, organ_type, blood_type, hla_profile, status)
            VALUES (:pid, 1, 'kidney', :bt, :hla, 'available')
            ON CONFLICT DO NOTHING
        """), {"pid": new_pair["pair_id"], "bt": d_row["blood_type"], "hla": d_row["hla_profile"]})

    await db.commit()
    return PairedDonationResponse(**new_pair)
