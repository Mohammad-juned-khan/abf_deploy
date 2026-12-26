
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date


class UserInviteRequest(BaseModel):
    email: EmailStr
    role_id: int
    designation_id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    allow_permissions: Optional[List[str]] = []
    deny_permissions: Optional[List[str]] = []


class OTPVerificationRequest(BaseModel):
    token: str
    otp: str


class UserRegistrationWithOTPRequest(BaseModel):
    token: str
    otp: str
    username: str
    email: EmailStr = Field(..., alias="email_id")
    password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    profile_image_url: Optional[str] = None
    phone_number: Optional[int] = None
class UpdateUserRequest(BaseModel):
    user_id: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role_id: Optional[int] = None
    designation_id: Optional[int] = None
    allow_permissions: Optional[List[str]] = None
    deny_permissions: Optional[List[str]] = None