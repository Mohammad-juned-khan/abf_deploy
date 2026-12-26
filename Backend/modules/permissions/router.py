from fastapi import APIRouter, Depends
from core.security import get_current_user
from fastapi import (HTTPException,Depends)
from .models import *
from .service import *


router = APIRouter(
    prefix="/api",
    tags=["Permissions"]
)

@router.get("/users/profile")
async def get_user_profile(current_user=Depends(get_current_user)):
    return await get_user_profile_service(current_user)


@router.put("/users/update_profile")
async def update_own_profile(update_data:UserProfileUpdate,current_user=Depends(get_current_user)):
    return await update_own_profile_service(update_data,current_user=current_user)

@router.get("/permissions/all")
async def get_all_permissions(current_user=Depends(get_current_user)):
    return await get_all_permissions_service(current_user=current_user)

@router.get("/permissions/user/{user_id}")
async def get_user_permissions_endpoint(user_id: str, current_user=Depends(get_current_user)):
    return await get_user_permissions_endpoint_service(user_id, current_user)

@router.post("/permissions/check")
async def check_user_permission(permission_check: UserPermissionCheck, current_user=Depends(get_current_user)):
    return await check_user_permission_service(permission_check, current_user)

@router.get("/permissions/my")
async def get_my_permissions(current_user=Depends(get_current_user)):
    return await get_my_permissions_service(current_user)

@router.get("/permissions/all-unique")
async def get_all_unique_permissions(current_user=Depends(get_current_user)):
    return await get_all_unique_permissions_service(current_user)