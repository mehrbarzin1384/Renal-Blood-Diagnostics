"""
Hospitals Management Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import HospitalCreate, HospitalResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/hospitals", tags=["Hospitals"])

@router.get("", response_model=List[HospitalResponse])
async def list_hospitals(
    city: str = None,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = "SELECT hospital_id, name, city, address, license_code, has_transplant_unit, created_at FROM hospital"
    params = {}
    if city:
        sql += " WHERE city ILIKE :city"
        params["city"] = f"%{city}%"
    sql += " ORDER BY hospital_id ASC"
    
    res = await db.execute(text(sql), params)
    return [HospitalResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/{hospital_id}", response_model=HospitalResponse)
async def get_hospital(
    hospital_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(
        text("SELECT hospital_id, name, city, address, license_code, has_transplant_unit, created_at FROM hospital WHERE hospital_id = :id"),
        {"id": hospital_id}
    )
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="بیمارستان یافت نشد")
    return HospitalResponse(**dict(row))

@router.post("", response_model=HospitalResponse, status_code=status.HTTP_201_CREATED)
async def create_hospital(
    req: HospitalCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin"))
):
    query = text("""
        INSERT INTO hospital (name, city, address, license_code, has_transplant_unit)
        VALUES (:name, :city, :address, :license_code, :has_transplant_unit)
        RETURNING hospital_id, name, city, address, license_code, has_transplant_unit, created_at
    """)
    res = await db.execute(query, req.model_dump())
    await db.commit()
    return HospitalResponse(**dict(res.mappings().first()))
