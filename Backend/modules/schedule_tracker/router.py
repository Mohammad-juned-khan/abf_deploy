from fastapi import APIRouter, Depends,Query 
from core.security import get_current_user

from .models import *
from .service import *

router = APIRouter(
    prefix="/api/scheduler",
    tags=["Schedule Tracker"]
)


@router.get("/full")
async def get_full_schedule():
    return await get_full_schedule_service()


@router.get("/export")
async def export_schedule():
    return await export_excel_service()

@router.post("/stage/reschedule")
async def reschedule_stage(
    req: RescheduleReq,
    current_user=Depends(get_current_user)
):
    return await reschedule_service(req, current_user)



@router.post("/stage/activity")
async def add_activity(data: ActivityReq, current_user=Depends(get_current_user)):
    return await add_activity_service(data,current_user)






@router.get("/section-maintenance/upcoming")
async def get_upcoming_maintenance( current_user=Depends(get_current_user)):
    return await get_upcoming_maintenance_service(current_user)


