from fastapi import APIRouter, Depends, Response
from core.security import get_current_user
from fastapi.staticfiles import StaticFiles

from .models import *

from .service import *

router = APIRouter(
    prefix="/api/rover",
    tags=["Rover Module"]
)


@router.get("/get_rover_data")
async def get_rover_data(current_user=Depends(get_current_user)):
    return await get_all_rover_inspections_service(current_user)

# Public (no auth) because <img> tags can't send the auth header
@router.get("/image/{inspection_id}")
async def get_rover_image(inspection_id: str):
    image = await get_rover_image_service(inspection_id)
    return Response(content=bytes(image), media_type="image/jpeg",
                    headers={"Cache-Control": "public, max-age=3600"})

@router.post("/{defect_id}/maintenance/instant")
async def rover_instant_maintenance(defect_id: str, payload: RoverInstantMaintenanceRequest):
    return await rover_instant_maintenance_service(defect_id, payload)

@router.post("/{defect_id}/maintenance/schedule")
async def rover_schedule_maintenance(defect_id: str, payload: RoverScheduledMaintenanceRequest):
    return await rover_schedule_maintenance_service(defect_id, payload)

@router.post("/{defect_id}/maintenance/resolve")
async def resolve_rover_maintenance(defect_id: str, payload: ResolveMaintenanceRequest):
    return await resolve_rover_service(defect_id, payload)

@router.get("/initiations")
async def get_all_rover_initiations(current_user=Depends(get_current_user)):
    return await get_all_rover_initiations_service(current_user)

@router.post("/initiate")
async def initiate_rover(payload: RoverInitiateRequest, current_user=Depends(get_current_user)):
    return await initiate_rover_service(payload, current_user)

@router.put("/initiation/{initiation_id}")
async def update_rover_initiation(initiation_id: str, data: RoverInitiationUpdateRequest, current_user=Depends(get_current_user)):
    return await update_rover_initiation_service(initiation_id, data, current_user)

@router.post("/close/{initiation_id}")
async def close_rover_initiation(initiation_id: str, current_user=Depends(get_current_user)):
    return await close_rover_service(initiation_id, current_user)