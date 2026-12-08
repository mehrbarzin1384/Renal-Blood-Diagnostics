"""
Admin & Maintenance Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.dependencies import require_role

router = APIRouter(prefix="/admin", tags=["Admin & Database Operations"])

@router.post("/refresh-materialized-views")
async def refresh_materialized_views(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    """Refreshes mv_blood_inventory materialized view."""
    await db.execute(text("SELECT fn_refresh_blood_inventory()"))
    await db.commit()
    return {"message": "نمای مادی موجودی خون (mv_blood_inventory) با موفقیت به‌روزرسانی شد"}

@router.post("/expire-old-blood")
async def expire_old_blood(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator"))
):
    """Batch updates status to 'expired' for available units past expiry date."""
    res = await db.execute(text("""
        UPDATE blood_unit 
        SET status = 'expired'
        WHERE status = 'available' AND expiry_date <= NOW()
        RETURNING donation_id, fraction_no
    """))
    await db.commit()
    count = len(res.fetchall())
    return {"message": f"تعداد {count} واحد خونی منقضی شده با موفقیت به وضعیت 'expired' تغییر یافت", "expired_count": count}

@router.get("/audit-log")
async def get_audit_log(
    table: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin"))
):
    """Queries audit_log table with table and pagination filters."""
    sql = """
        SELECT log_id, table_name, action, record_id, actor_id, changed_at, old_data, new_data
        FROM audit_log
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if table:
        sql += " AND table_name = :tbl"
        params["tbl"] = table
    
    sql += " ORDER BY changed_at DESC LIMIT :limit OFFSET :offset"
    res = await db.execute(text(sql), params)
    return [dict(r) for r in res.mappings().all()]
