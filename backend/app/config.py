"""
Application Configuration
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Kidney Exchange & Blood Bank Management System"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    API_V1_PREFIX: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql+asyncpg://app:app_secret@localhost:5432/kidney_blood"
    )
    
    # JWT & Auth
    JWT_SECRET: str = os.getenv("JWT_SECRET", "super_secret_jwt_key_for_kidney_blood_system_1405_kerman")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000"
    ]
    
    # Student Metadata
    STUDENT_NAME: str = "Mehrbarzin Rostami"
    STUDENT_ID: str = "402405013"
    UNIVERSITY: str = "Shahid Bahonar University of Kerman"
    COURSE: str = "Database Systems (پایگاه داده)"
    SEMESTER: str = "Fall 1405-1406"

    class Config:
        case_sensitive = True

settings = Settings()
