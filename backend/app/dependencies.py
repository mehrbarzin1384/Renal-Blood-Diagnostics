"""
FastAPI Dependencies: Auth, RBAC, and RLS Session Setup
Student: Mehrbarzin Rostami | ID: 402405013
Shahid Bahonar University of Kerman
"""
from typing import Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import get_db_session
from app.services.auth_service import decode_access_token

security = HTTPBearer(auto_error=False)

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db_session)
) -> dict:
    """Validate JWT token and inject RLS parameters into active DB session."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    payload = decode_access_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Set PostgreSQL session-local settings for Row-Level Security (RLS) and Audit
    role = payload.get("role", "viewer")
    hosp_id = payload.get("hospital_id")
    user_id = payload.get("user_id")

    hosp_str = str(hosp_id) if hosp_id is not None else ""
    user_str = str(user_id) if user_id is not None else ""

    await db.execute(text(f"SET LOCAL app.role = '{role}'"))
    await db.execute(text(f"SET LOCAL app.hospital_id = '{hosp_str}'"))
    await db.execute(text(f"SET LOCAL app.actor_id = '{user_str}'"))

    return payload

def require_role(*allowed_roles: str):
    """Enforces Role-Based Access Control (RBAC)."""
    async def role_checker(current_user: dict = Depends(get_current_user)) -> dict:
        user_role = current_user.get("role")
        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden: requires one of {allowed_roles}, your role is '{user_role}'"
            )
        return current_user
    return role_checker
