# modules/auth/router.py

from fastapi import APIRouter, Depends
from core.security import get_current_user

from .models import (
    LoginRequest,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    VerifyResetOTPRequest,
    ResetPasswordWithConfirm
)

from .service import (
    login_user,
    change_password_service,forgot_password_with_otp,verify_reset_otp_service,reset_password_otp_service
)

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# -----------------------------------------
# LOGIN
# -----------------------------------------

@router.post("/login")
async def login(data: LoginRequest):
    return await login_user(data)


# -----------------------------------------
# CHANGE PASSWORD
# -----------------------------------------

@router.put("/change-password")
async def change_password(
        data: ChangePasswordRequest,
        current_user=Depends(get_current_user)
):
    return await change_password_service(current_user, data)


@router.post("/forgot-password-otp")
async def forgot_password(data: ForgotPasswordRequest):
 
    return await forgot_password_with_otp( data)

@router.post("/verify-reset-otp")
async def verify_reset_otp(payload: VerifyResetOTPRequest):
    return await verify_reset_otp_service(payload)



@router.post("/reset-password-otp")
async def reset_password_with_otp(data: ResetPasswordWithConfirm):
    return await reset_password_otp_service( data)