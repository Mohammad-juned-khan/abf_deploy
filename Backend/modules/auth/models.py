# modules/auth/models.py

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class VerifyResetOTPRequest(BaseModel):
    email: EmailStr
    otp: str

class ResetPasswordWithConfirm(BaseModel):
    token: str
    new_password: str
    confirm_password: str


