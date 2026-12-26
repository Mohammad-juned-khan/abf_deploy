from pydantic import BaseModel
from typing import Optional, List


class UserPermissionCheck(BaseModel):
    user_id: str
    permission: str


class UserProfileUpdate(BaseModel):
    """For editing own profile."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    profile_image_url: Optional[str] = None
    phone_number: Optional[int] = None