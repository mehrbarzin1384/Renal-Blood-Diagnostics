"""
Patients Management Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.entities import PatientCreate, PatientUpdate, PatientResponse, TransfusionResponse
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/patients", tags=["Patients"])

@router.get("", response_model=List[PatientResponse])
async def list_patients(
    urgency: Optional[int] = Query(None, ge=1, le=3),
    hospital_id: Optional[int] = Query(None),
    requires_blood: Optional[bool] = Query(None),
    requires_kidney: Optional[bool] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT p.patient_id, p.national_code, p.full_name, p.birth_date, p.gender, p.blood_type,
               p.hla_profile, p.urgency_level, p.waiting_since, p.hospital_id, p.requires_kidney,
               p.requires_blood, p.created_at, h.name as hospital_name
        FROM patient p
        JOIN hospital h ON h.hospital_id = p.hospital_id
        WHERE 1=1
    """
    params = {"limit": limit, "offset": offset}
    if urgency:
        sql += " AND p.urgency_level = :urgency"
        params["urgency"] = urgency
    if hospital_id:
        sql += " AND p.hospital_id = :hid"
        params["hid"] = hospital_id
    if requires_blood is not None:
        sql += " AND p.requires_blood = :rb"
        params["rb"] = requires_blood
    if requires_kidney is not None:
        sql += " AND p.requires_kidney = :rk"
        params["rk"] = requires_kidney
    
    sql += " ORDER BY p.urgency_level DESC, p.waiting_since ASC LIMIT :limit OFFSET :offset"
    
    res = await db.execute(text(sql), params)
    return [PatientResponse(**dict(r)) for r in res.mappings().all()]

@router.get("/waitlist")
async def get_patient_waitlist(
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor", "nurse", "viewer"))
):
    sql = """
        SELECT patient_id, national_code, full_name, blood_type, urgency_level,
               waiting_since, hospital_id, hospital_name, requires_kidney, requires_blood,
               priority_rank
        FROM v_patient_waitlist
        ORDER BY priority_rank ASC
        LIMIT 100
    """
    res = await db.execute(text(sql))
    return [dict(r) for r in res.mappings().all()]

@router.get("/{patient_id}/journey")
async def get_patient_journey(
    patient_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    if current_user.get("role") == "patient" and current_user.get("patient_id") != patient_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to other patient records")

    p_res = await db.execute(text("""
        SELECT p.patient_id, p.national_code, p.full_name, p.birth_date, p.gender, p.blood_type,
               p.hla_profile, p.urgency_level, p.waiting_since, p.hospital_id, p.requires_kidney,
               p.requires_blood, p.case_stage, h.name AS hospital_name
        FROM patient p
        JOIN hospital h ON h.hospital_id = p.hospital_id
        WHERE p.patient_id = :pid
    """), {"pid": patient_id})
    patient = p_res.mappings().first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    pair_res = await db.execute(text("""
        SELECT pd.pair_id, pd.compatibility_status, pd.is_active,
               d.donor_id, d.full_name AS donor_name, d.blood_type AS donor_blood_type
        FROM paired_donation pd
        JOIN donor d ON d.donor_id = pd.donor_id
        WHERE pd.patient_id = :pid
        ORDER BY pd.pair_id DESC
        LIMIT 1
    """), {"pid": patient_id})
    pair = pair_res.mappings().first()

    cycle = None
    cycle_members = []
    if pair:
        c_res = await db.execute(text("""
            SELECT ec.cycle_id, ec.cycle_size, ec.status, ec.total_survival_score, ec.created_at
            FROM cycle_membership cm
            JOIN exchange_cycle ec ON ec.cycle_id = cm.cycle_id
            WHERE cm.pair_id = :pair_id
            ORDER BY ec.cycle_id DESC
            LIMIT 1
        """), {"pair_id": pair["pair_id"]})
        c_row = c_res.mappings().first()
        if c_row:
            cycle = dict(c_row)
            m_res = await db.execute(text("""
                SELECT cm.position, pd.pair_id,
                       d.full_name AS donor_name, d.blood_type AS donor_blood_type,
                       pt.full_name AS patient_name, pt.blood_type AS patient_blood_type,
                       h.name AS hospital_name
                FROM cycle_membership cm
                JOIN paired_donation pd ON pd.pair_id = cm.pair_id
                JOIN donor d ON d.donor_id = pd.donor_id
                JOIN patient pt ON pt.patient_id = pd.patient_id
                JOIN hospital h ON h.hospital_id = pt.hospital_id
                WHERE cm.cycle_id = :cid
                ORDER BY cm.position ASC
            """), {"cid": cycle["cycle_id"]})
            cycle_members = [dict(r) for r in m_res.mappings().all()]

    alloc_res = await db.execute(text("""
        SELECT allocation_id, cycle_id, organ_pair_id, organ_no, surgery_status, transplant_date
        FROM allocation
        WHERE recipient_patient_id = :pid
        ORDER BY allocation_id DESC
        LIMIT 1
    """), {"pid": patient_id})
    allocation = alloc_res.mappings().first()

    t_res = await db.execute(text("""
        SELECT t.transfusion_id, t.transfusion_time, t.volume_transfused, bu.blood_type
        FROM transfusion t
        JOIN blood_unit bu ON bu.donation_id = t.blood_unit_donation_id AND bu.fraction_no = t.blood_unit_fraction_no
        WHERE t.patient_id = :pid
        ORDER BY t.transfusion_time DESC
        LIMIT 5
    """), {"pid": patient_id})
    transfusions = [dict(r) for r in t_res.mappings().all()]

    # Compute 1..7 stage (or use manual case_stage override if set)
    if patient.get("case_stage") is not None:
        stage = patient["case_stage"]
    else:
        stage = 2 if patient["requires_kidney"] else 1
        if pair:
            stage = 3
        if cycle:
            stage = 4 if cycle["status"] == "candidate" else 5
        if allocation:
            st = allocation["surgery_status"]
            if st in ("transplanted", "completed"):
                stage = 7
            elif st == "scheduled":
                stage = 6
            else:
                stage = 5

    return {
        "patient": dict(patient),
        "stage": stage,
        "pair": dict(pair) if pair else None,
        "cycle": cycle,
        "cycle_members": cycle_members,
        "allocation": dict(allocation) if allocation else None,
        "transfusions": transfusions,
    }

@router.patch("/{patient_id}", response_model=PatientResponse)
async def update_patient(
    patient_id: int,
    req: PatientUpdate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor"))
):
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided to update")

    set_clause = ", ".join(f"{k} = :{k}" for k in updates.keys())
    updates["pid"] = patient_id
    sql = f"""
        UPDATE patient
        SET {set_clause}
        WHERE patient_id = :pid
        RETURNING patient_id, national_code, full_name, birth_date, gender, blood_type,
                  hla_profile, urgency_level, waiting_since, hospital_id, requires_kidney,
                  requires_blood, created_at
    """
    res = await db.execute(text(sql), updates)
    await db.commit()
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Patient not found")
    data = dict(row)
    hosp = await db.execute(text("SELECT name FROM hospital WHERE hospital_id = :id"), {"id": data["hospital_id"]})
    h_row = hosp.mappings().first()
    data["hospital_name"] = h_row["name"] if h_row else None
    return PatientResponse(**data)

@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(get_current_user)
):
    sql = """
        SELECT p.patient_id, p.national_code, p.full_name, p.birth_date, p.gender, p.blood_type,
               p.hla_profile, p.urgency_level, p.waiting_since, p.hospital_id, p.requires_kidney,
               p.requires_blood, p.created_at, h.name as hospital_name
        FROM patient p
        JOIN hospital h ON h.hospital_id = p.hospital_id
        WHERE p.patient_id = :id
    """
    res = await db.execute(text(sql), {"id": patient_id})
    row = res.mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="بیمار یافت نشد")
    return PatientResponse(**dict(row))

@router.get("/{patient_id}/transfusions", response_model=List[TransfusionResponse])
async def get_patient_transfusions(
    patient_id: int,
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
        WHERE t.patient_id = :pid
        ORDER BY t.transfusion_time DESC
    """
    res = await db.execute(text(sql), {"pid": patient_id})
    return [TransfusionResponse(**dict(r)) for r in res.mappings().all()]

@router.post("", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
async def create_patient(
    req: PatientCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user: dict = Depends(require_role("admin", "coordinator", "doctor"))
):
    query = text("""
        INSERT INTO patient (national_code, full_name, birth_date, gender, blood_type, hla_profile, urgency_level, hospital_id, requires_kidney, requires_blood)
        VALUES (:national_code, :full_name, :birth_date, :gender, :blood_type, :hla_profile, :urgency_level, :hospital_id, :requires_kidney, :requires_blood)
        RETURNING patient_id, national_code, full_name, birth_date, gender, blood_type, hla_profile, urgency_level, waiting_since, hospital_id, requires_kidney, requires_blood, created_at
    """)
    res = await db.execute(query, req.model_dump())
    await db.commit()
    row = dict(res.mappings().first())
    # Query hospital name
    hosp = await db.execute(text("SELECT name FROM hospital WHERE hospital_id = :id"), {"id": row["hospital_id"]})
    h_row = hosp.mappings().first()
    row["hospital_name"] = h_row["name"] if h_row else None
    return PatientResponse(**row)
