from fastapi import APIRouter, Depends
from core.security import *
from core.database import *
from .models import *
from .service import *
from fastapi.responses import Response
router = APIRouter(
    prefix="/api",
    tags=["Anode Module"]
)


@router.get("/anode/image/{sn}")
async def get_anode_image(sn: int, current_user=Depends(require_permission("view_anode_packets"))):
    return await get_anode_image_service(sn, current_user)




@router.get("/get-anode-details")
async def get_anode_details(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    current_user=Depends(require_permission("view_anode_packets"))
):
    return await get_anode_details_service(start_date, end_date, current_user)



@router.get("/anode-packet/image/{sn}")
async def get_anode_packet_image(sn: int, current_user=Depends(get_current_user)):
    return await get_anode_packet_image_service(sn, current_user)




@router.get("/get-anode-packet-details")
async def get_anode_packet_details(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    current_user=Depends(get_current_user)
):
    return await get_anode_packet_details_service(start_date, end_date, current_user)


@router.put("/update-anode-details")
async def update_anode_details(payload: UpdateAnodeOCR,current_user=Depends(get_current_user)):
    return await update_anode_details_service(payload,current_user)


@router.put("/update-anode-packet-details")
async def update_anode_packet_details(payload: UpdateAnodePacket ,current_user=Depends(get_current_user)):
    return await update_anode_packet_details_service(payload,current_user)


@router.get("/anode/detection/zones")
def anode_detection_zones(current_user=Depends(require_permission("view_anode_packets"))):
    return call_anode_engine("GET", "/zones")


@router.post("/anode/start-detection")
def anode_start_detection(payload: AnodeZones, current_user=Depends(require_permission("edit_anode_packet"))):
    return call_anode_engine("POST", "/start", {"zones": payload.zones})


@router.post("/anode/stop-detection")
def anode_stop_detection(payload: AnodeZones, current_user=Depends(require_permission("edit_anode_packet"))):
    return call_anode_engine("POST", "/stop", {"zones": payload.zones})
