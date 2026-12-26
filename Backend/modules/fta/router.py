from fastapi import APIRouter, Depends ,Query
from fastapi.responses import Response
from core.security import get_current_user
from .models import *
from .service import *


router = APIRouter(
    prefix="/api/fta",
    tags=["FTA Module"]
)


@router.post("/{defect_id}/maintenance/instant")
async def fta_instant_maintenance(defect_id: str, payload: InstantMaintenanceRequest):
    return await fta_instant_maintenance_service(defect_id, payload)


@router.get("/maintenance/schedule/section/{section_no}")
async def get_future_maintenance_dates(section_no: int):
    return await get_future_maintenance_dates_service(section_no)


@router.post("/{defect_id}/maintenance/schedule")
async def fta_schedule_maintenance(defect_id: str, payload: ScheduledMaintenanceRequest):
    return await fta_schedule_maintenance_service(defect_id, payload)


@router.get("/image/{detection_id}")
async def get_fta_image(detection_id: str):
    """Public (used directly by <img src>): annotated SAM detection image."""
    image = await get_fta_image_service(detection_id)
    return Response(content=bytes(image), media_type="image/jpeg",
                    headers={"Cache-Control": "public, max-age=3600"})


@router.get("/get-fta-data")
async def get_all_fta_inspections(current_user=Depends(get_current_user)):
    return await get_all_fta_inspections_service(current_user)


@router.post("/{defect_id}/maintenance/resolve")
async def resolve_fta(defect_id: str, payload: ResolveMaintenanceRequest):
    return await resolve_fta_service(defect_id, payload)


# @router.post("/start-detection")
# async def start_sam_detection():
#     return await sam_start_detection_service()

@router.post("/start-detection")
async def start_sam_detection(
    source: VALID_SOURCES = Query(..., description="fta1, fta2, anode_packet, anode_ocr")
):
    return await sam_start_detection_service(source)
# @router.post("/pause-detection")
# async def pause_sam_detection():
#     return await sam_pause_detection_service()

@router.post("/pause-detection")
async def pause_sam_detection(
    source: VALID_SOURCES = Query(..., description="fta1, fta2, anode_packet, anode_ocr")
):
    return await sam_pause_detection_service(source)
@router.get("/cameras")
async def get_camera_urls():
    return await get_camera_urls_service()