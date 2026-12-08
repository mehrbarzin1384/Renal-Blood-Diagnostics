from typing import Optional
from pydantic import BaseModel, Field

class LoginRequest(BaseModel):
    username: str
    password: str

class NationalLoginRequest(BaseModel):
    national_code: str = Field(..., pattern=r"^\d{10}$")

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    username: str
    hospital_id: Optional[int] = None
    user_id: int
    patient_id: Optional[int] = None
    national_code: Optional[str] = None

class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6)
    role: str = Field(..., pattern="^(admin|coordinator|doctor|nurse|viewer)$")
    hospital_id: Optional[int] = None

class UserResponse(BaseModel):
    user_id: int
    username: str
    role: str
    hospital_id: Optional[int] = None
