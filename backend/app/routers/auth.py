"""
Authentication Router
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.schemas.auth import LoginRequest, NationalLoginRequest, Token, UserCreate, UserResponse
from app.services.auth_service import verify_password, hash_password, create_access_token
from app.dependencies import get_current_user, require_role

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=Token)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db_session)):
    query = text("SELECT user_id, username, password_hash, role, hospital_id FROM app_user WHERE username = :uname")
    res = await db.execute(query, {"uname": req.username})
    user = res.mappings().first()

    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="نام کاربری یا رمز عبور اشتباه است (Invalid credentials)"
        )
    
    token_data = {
        "sub": user["username"],
        "user_id": user["user_id"],
        "role": user["role"],
        "hospital_id": user["hospital_id"]
    }
    access_token = create_access_token(token_data)

    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user["role"],
        username=user["username"],
        hospital_id=user["hospital_id"],
        user_id=user["user_id"]
    )

@router.post("/national-login", response_model=Token)
async def national_login(req: NationalLoginRequest, db: AsyncSession = Depends(get_db_session)):
    """Scoped status-only login using a 10-digit National ID (patient or coordinator)."""
    query = text("""
        SELECT patient_id, national_code, full_name, hospital_id
        FROM patient
        WHERE national_code = :nc
    """)
    res = await db.execute(query, {"nc": req.national_code})
    patient = res.mappings().first()

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No case found with this National ID."
        )

    token_data = {
        "sub": patient["national_code"],
        "user_id": patient["patient_id"],
        "role": "patient",
        "hospital_id": patient["hospital_id"],
        "patient_id": patient["patient_id"],
        "national_code": patient["national_code"],
    }
    access_token = create_access_token(token_data)

    return Token(
        access_token=access_token,
        token_type="bearer",
        role="patient",
        username=patient["full_name"],
        hospital_id=patient["hospital_id"],
        user_id=patient["patient_id"],
        patient_id=patient["patient_id"],
        national_code=patient["national_code"],
    )

@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session)
):
    if current_user.get("role") == "patient":
        p_res = await db.execute(
            text("SELECT patient_id, national_code, full_name, hospital_id FROM patient WHERE patient_id = :pid"),
            {"pid": current_user.get("patient_id")}
        )
        p = p_res.mappings().first()
        if not p:
            raise HTTPException(status_code=404, detail="Patient not found")
        return UserResponse(
            user_id=p["patient_id"],
            username=p["full_name"],
            role="patient",
            hospital_id=p["hospital_id"],
        )

    query = text("SELECT user_id, username, role, hospital_id FROM app_user WHERE user_id = :uid")
    res = await db.execute(query, {"uid": current_user["user_id"]})
    user = res.mappings().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**dict(user))

@router.post("/register", response_model=UserResponse)
async def register(
    req: UserCreate,
    current_user: dict = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db_session)
):
    # Check if username exists
    check = await db.execute(text("SELECT 1 FROM app_user WHERE username = :uname"), {"uname": req.username})
    if check.first():
        raise HTTPException(status_code=400, detail="این نام کاربری قبلاً ثبت شده است")

    pw_hash = hash_password(req.password)
    insert_query = text("""
        INSERT INTO app_user (username, password_hash, role, hospital_id)
        VALUES (:uname, :pwd, :role, :hid)
        RETURNING user_id, username, role, hospital_id
    """)
    res = await db.execute(insert_query, {
        "uname": req.username,
        "pwd": pw_hash,
        "role": req.role,
        "hid": req.hospital_id
    })
    await db.commit()
    new_user = res.mappings().first()
    return UserResponse(**dict(new_user))
