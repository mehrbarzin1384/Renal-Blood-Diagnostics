"""
Kidney Exchange & Blood Bank Management System - Backend Application
Student: Mehrbarzin Rostami | ID: 402405013
Faculty of Engineering, Department of Computer Engineering
Shahid Bahonar University of Kerman
"""
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncpg
from app.config import settings
from app.routers import (
    auth, hospitals, donors, patients, donations,
    blood_units, transfusions, paired_donations,
    exchange_cycles, allocations, reports, admin
)

app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Production-grade Kidney Paired Exchange Network (Roth & Shapley Algorithm) & Blood Bank System. "
        "Academic Project by Mehrbarzin Rostami (ID: 402405013), Shahid Bahonar University of Kerman."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------------------------
# PostgreSQL Structured Error Handling
# ------------------------------------------------------------------------------
@app.exception_handler(asyncpg.PostgresError)
async def asyncpg_exception_handler(request: Request, exc: asyncpg.PostgresError):
    sqlstate = getattr(exc, "sqlstate", "UNKNOWN")
    error_message = exc.message if hasattr(exc, "message") else str(exc)

    status_code = status.HTTP_400_BAD_REQUEST
    if sqlstate == "23505":  # unique_violation
        status_code = status.HTTP_409_CONFLICT
        error_code = "UNIQUE_VIOLATION"
    elif sqlstate == "23503":  # foreign_key_violation
        status_code = status.HTTP_409_CONFLICT
        error_code = "FOREIGN_KEY_VIOLATION"
    elif sqlstate == "23514":  # check_violation
        error_code = "CHECK_CONSTRAINT_VIOLATION"
    elif sqlstate == "P0001":  # raise_exception (Custom PL/pgSQL trigger or procedure error)
        error_code = "BUSINESS_RULE_VIOLATION"
    else:
        error_code = f"PG_ERROR_{sqlstate}"

    return JSONResponse(
        status_code=status_code,
        content={
            "error": error_message,
            "code": error_code,
            "sqlstate": sqlstate,
            "detail": getattr(exc, "detail", None)
        }
    )

# ------------------------------------------------------------------------------
# Routers Registration
# ------------------------------------------------------------------------------
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(hospitals.router, prefix=settings.API_V1_PREFIX)
app.include_router(donors.router, prefix=settings.API_V1_PREFIX)
app.include_router(patients.router, prefix=settings.API_V1_PREFIX)
app.include_router(donations.router, prefix=settings.API_V1_PREFIX)
app.include_router(blood_units.router, prefix=settings.API_V1_PREFIX)
app.include_router(transfusions.router, prefix=settings.API_V1_PREFIX)
app.include_router(paired_donations.router, prefix=settings.API_V1_PREFIX)
app.include_router(exchange_cycles.router, prefix=settings.API_V1_PREFIX)
app.include_router(allocations.router, prefix=settings.API_V1_PREFIX)
app.include_router(reports.router, prefix=settings.API_V1_PREFIX)
app.include_router(admin.router, prefix=settings.API_V1_PREFIX)

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "author": settings.STUDENT_NAME,
        "student_id": settings.STUDENT_ID,
        "university": settings.UNIVERSITY,
        "semester": settings.SEMESTER
    }
