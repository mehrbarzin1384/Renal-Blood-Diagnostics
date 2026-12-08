"""
Donations Management Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import DonationCreate, DonationResponse, BloodUnitResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/donations", tags=["Donations"])

@router.get("", response_model=List[DonationResponse])
async def list_donations(
    donor_id: Optional[int] = Query(None),
    hospital_id: Optional[int] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT d.donation_id, d.donor_id, d.hospital_id, d.staff_id, d.donation_date,
               d.donation_type, d.screening_status, d.notes,
               dn.full_name as donor_name, h.name as hospital_name
        FROM donation d
        JOIN donor dn ON dn.donor_id = d.donor_id
        JOIN hospital h ON h.hospital_id = d.hospital_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if donor_id:
        sql += " AND d.donor_id = :did"
        params["did"] = donor_id
    if hospital_id:
        sql += " AND d.hospital_id = :hid"
        params["hid"] = hospital_id
    
    sql += " ORDER BY d.donation_date DESC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [DonationResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/{donation_id}/blood-units", response_model=List[BloodUnitResponse])
async def get_donation_units(
    donation_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT bu.donation_id, bu.fraction_no, bu.blood_type, bu.volume_ml,
               bu.collection_date, bu.expiry_date, bu.status, h.name as hospital_name
        FROM blood_unit bu
        JOIN donation d ON d.donation_id = bu.donation_id
        JOIN hospital h ON h.hospital_id = d.hospital_id
        WHERE bu.donation_id = :id
        ORDER BY bu.fraction_no ASC
    """
    res = await db.execute(text(sql), {"id": donation_id})
    return [BloodUnitResponse(**dict(r)) for r in res.mappings().all()]

@router.post("", response_model=DonationResponse, status_code=status.HTTP_201_CREATED)
async def create_donation(
    req: DonationCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "nurse", "doctor"))
):
    # This insert triggers fn_check_donation_interval and fn_update_donor_last_donation!
    query = text("""
        INSERT INTO donation (donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status, notes)
        VALUES (:donor_id, :hospital_id, :staff_id, COALESCE(:donation_date, NOW()), :donation_type, :screening_status, :notes)
        RETURNING donation_id, donor_id, hospital_id, staff_id, donation_date, donation_type, screening_status, notes
    """)
    res = await db.execute(query, req.model_dump())
    new_donation = dict(res.mappings().first())

    # If passed, automatically create standard blood fraction units
    if req.screening_status == "passed":
        # Get donor blood type
        bt_res = await db.execute(text("SELECT blood_type FROM donor WHERE donor_id = :did"), {"did": req.donor_id})
        bt_row = bt_res.mappings().first()
        blood_type = bt_row["blood_type"] if bt_row else "O+"
        
        # Whole blood produces RBC (fraction 1) and Plasma (fraction 2)
        unit_query = text("""
            INSERT INTO blood_unit (donation_id, fraction_no, blood_type, volume_ml, collection_date, expiry_date, status)
            VALUES 
            (:did, 1, :bt, 250, :c_date, :c_date + INTERVAL '35 days', 'available'),
            (:did, 2, :bt, 200, :c_date, :c_date + INTERVAL '365 days', 'available')
            ON CONFLICT DO NOTHING
        """)
        await db.execute(unit_query, {
            "did": new_donation["donation_id"],
            "bt": blood_type,
            "c_date": new_donation["donation_date"]
        })

    await db.commit()
    return DonationResponse(**new_donation)
