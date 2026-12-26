
from fastapi import APIRouter, Depends
from core.security import get_current_user
from fastapi import (Depends,BackgroundTasks)
from .models import *
from .service import *



router = APIRouter(
    prefix="/api",
    tags=["Dashboard"]
)

@router.get("/dashboard_shift")
async def get_dashboard_shift(current_user=Depends(get_current_user)):
    return await get_dashboard_shift_service(current_user)


@router.get("/defect_types")
async def get_defect_types(current_user=Depends(get_current_user)):
    return await get_defect_types_service(current_user)

@router.get("/detection_source")
async def get_detection_source(current_user=Depends(get_current_user)):
    return await get_detection_sources_service(current_user)

@router.get("/maintenance_status")
async def get_maintenance_status(current_user=Depends(get_current_user)):
    return await get_maintenance_status_service(current_user)


@router.get("/location_types")
async def get_location_types(current_user=Depends(get_current_user)):
    return await get_location_types_service(current_user)