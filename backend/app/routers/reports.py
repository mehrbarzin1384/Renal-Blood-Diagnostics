"""
Analytical Reports Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import DashboardStats
from app.dependencies import get_current_user

router = APIRouter(prefix="/reports", tags=["Reports & Analytics"])

@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_kpis(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    # 1. KPIs
    donors_cnt = (await db.execute(text("SELECT COUNT(*) FROM donor"))).scalar() or 0
    patients_cnt = (await db.execute(text("SELECT COUNT(*) FROM patient WHERE requires_blood = TRUE OR requires_kidney = TRUE"))).scalar() or 0
    units_cnt = (await db.execute(text("SELECT COUNT(*) FROM blood_unit WHERE status = 'available' AND expiry_date > NOW()"))).scalar() or 0
    active_cycles_cnt = (await db.execute(text("SELECT COUNT(*) FROM exchange_cycle WHERE status = 'active'"))).scalar() or 0
    transfusions_cnt = (await db.execute(text("SELECT COUNT(*) FROM transfusion"))).scalar() or 0

    # 2. Top urgent patients
    urgent_res = await db.execute(text("""
        SELECT p.patient_id, p.full_name, p.blood_type, p.urgency_level, p.waiting_since, h.name as hospital_name
        FROM patient p
        JOIN hospital h ON h.hospital_id = p.hospital_id
        ORDER BY p.urgency_level DESC, p.waiting_since ASC
        LIMIT 5
    """))
    top_patients = [dict(r) for r in urgent_res.mappings().all()]

    # 3. Blood stock by type
    stock_res = await db.execute(text("""
        SELECT blood_type, COUNT(*)::INT as count, SUM(volume_ml)::INT as total_volume
        FROM blood_unit
        WHERE status = 'available' AND expiry_date > NOW()
        GROUP BY blood_type
        ORDER BY blood_type
    """))
    blood_stock = [dict(r) for r in stock_res.mappings().all()]

    # 4. Recent audit activity
    audit_res = await db.execute(text("""
        SELECT table_name, action, changed_at, record_id
        FROM audit_log
        ORDER BY changed_at DESC
        LIMIT 5
    """))
    recent_activity = [dict(r) for r in audit_res.mappings().all()]

    return DashboardStats(
        total_donors=donors_cnt,
        total_patients_waiting=patients_cnt,
        available_blood_units=units_cnt,
        active_exchange_cycles=active_cycles_cnt,
        total_transfusions_completed=transfusions_cnt,
        top_urgent_patients=top_patients,
        blood_stock_by_type=blood_stock,
        recent_activity=recent_activity
    )

@router.get("/blood-inventory")
async def get_blood_inventory_report(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(text("SELECT * FROM mv_blood_inventory ORDER BY hospital_name, blood_type"))
    return [dict(r) for r in res.mappings().all()]

@router.get("/waitlist")
async def get_waitlist_report(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(text("SELECT * FROM v_patient_waitlist ORDER BY blood_type, priority_rank ASC"))
    return [dict(r) for r in res.mappings().all()]

@router.get("/monthly-transfusions")
async def get_monthly_transfusions_report(
    months: int = Query(12, ge=1, le=36),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(text("""
        SELECT TO_CHAR(month, 'YYYY-MM') as month_str, blood_type, transfusions, reactions, total_volume
        FROM v_monthly_transfusion_stats
        ORDER BY month ASC
    """))
    return [dict(r) for r in res.mappings().all()]

@router.get("/cycle-stats")
async def get_cycle_stats_report(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(text("""
        SELECT status, COUNT(*)::INT as count, AVG(cycle_size)::NUMERIC(4,2) as avg_size,
               AVG(total_survival_score)::NUMERIC(6,2) as avg_score
        FROM exchange_cycle
        GROUP BY status
    """))
    return [dict(r) for r in res.mappings().all()]

@router.get("/donor-frequency")
async def get_donor_frequency_report(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    res = await db.execute(text("""
        SELECT dn.donor_id, dn.full_name, dn.blood_type, COUNT(d.donation_id)::INT as total_donations,
               MAX(d.donation_date) as latest_donation
        FROM donor dn
        JOIN donation d ON d.donor_id = dn.donor_id
        GROUP BY dn.donor_id, dn.full_name, dn.blood_type
        ORDER BY total_donations DESC
        LIMIT 20
    """))
    return [dict(r) for r in res.mappings().all()]
