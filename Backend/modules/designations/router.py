from fastapi import APIRouter, HTTPException
from modules.auth import router
from core.security import *
from core.config import *
from .service import (get_designations_service, create_designation_service, update_designation_service,delete_designation_service)
from .models import DesignationCreate, DesignationUpdate ,DesignationDelete
router = APIRouter(
    prefix="/api",
    tags=["Designations"]
)

@router.get("/designations")
async def get_designations(current_user=Depends(require_role(["Super Admin", "Admin", "View Access"]))):
     return await get_designations_service(current_user)


@router.post("/createDesignation")
async def create_designation_with_permissions(designation:DesignationCreate,current_user=Depends(require_permission("create_designation"))):
     return await create_designation_service(designation,current_user)

@router.put("/updateDesignation")
async def update_designation_with_permissions(designations:DesignationUpdate,current_user=Depends(require_permission("update_designation"))):
     return await update_designation_service(designations,current_user)

@router.delete("/deleteDesignation")
async def delete_designation_with_permissions(designations:DesignationDelete,current_user=Depends(require_permission("delete_designation"))):
     return await delete_designation_service(designations,current_user)