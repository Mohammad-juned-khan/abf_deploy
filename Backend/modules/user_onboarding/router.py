# modules/auth/router.py

from fastapi import APIRouter, Depends
from core.security import get_current_user
from fastapi import (Depends,BackgroundTasks)
from .models import (
    UserInviteRequest,
    OTPVerificationRequest,
    UserRegistrationWithOTPRequest,
    UpdateUserRequest
)
from .service import *

router = APIRouter(
    prefix="/api/users",
    tags=["Onboarding"]
)


# -----------------------------------------
# LOGIN
# -----------------------------------------

@router.post("/invite")
async def invite_user(data: UserInviteRequest,   background_tasks:BackgroundTasks,current_user=Depends(get_current_user)):
    return await invite_user_service(data, background_tasks , current_user)


@router.post("/verify-otp")
async def verify_otp(data: OTPVerificationRequest):
    return await verify_otp_service(data)


@router.get("/validate-invitation/{token}")
async def validate_invitation(token: str):
    return await validate_invitation_service(token)

@router.post("/register")
async def register_user(data: UserRegistrationWithOTPRequest):
    return await register_user_service(data)

@router.get("/management")
async def get_users_management(
    page: int = 1,
    limit: int = 50,
    current_user=Depends(get_current_user)
):
    return await get_users_management_service(page, limit, current_user)

@router.put("/update_user")
async def update_user(
    update_data: UpdateUserRequest,
    current_user=Depends(get_current_user)
):
    return await update_user_service(update_data, current_user)

@router.delete("/delete_user/{user_id}")
async def delete_user(
    user_id: str,
    current_user=Depends(get_current_user)
):
    return await delete_user_service(user_id, current_user)


@router.get("/invitations/pending")
async def get_pending_invitations(current_user=Depends(get_current_user)):
    return await get_pending_invitations_service(current_user)


@router.delete("/invitations/{invitation_id}")
async def delete_pending_invitation(
    invitation_id: str,
    current_user=Depends(get_current_user)
):
    return await cancel_invitation_service(invitation_id, current_user)


@router.get("/kpi/total-users")
async def get_total_users_kpi(current_user=Depends(get_current_user)):
    return await get_total_users_service(current_user)


@router.get("/kpi/active-users")
async def get_active_users_kpi(current_user=Depends(get_current_user)):
    return await get_active_users_service(current_user)

@router.get("/kpi/pending-invitations")
async def get_pending_invitations_kpi(current_user=Depends(get_current_user)):
    return await get_pending_invitations_kpi_service(current_user)