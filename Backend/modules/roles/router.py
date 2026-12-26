from fastapi import APIRouter, HTTPException
from modules.auth import router
from core.security import *
from core.config import *
from .service import (get_roles_service, get_role_details_service)

router = APIRouter(
    prefix="/api",
    tags=["Roles"]
)



@router.get("/roles")
async def get_roles(current_user=Depends(require_role(["Super Admin", "Admin"]))):
     return await get_roles_service(current_user)


@router.get("/roles/{role_id}")
async def get_role_details(
    role_id: int,
    current_user=Depends(get_current_user)
):
    return await get_role_details_service(role_id, current_user)