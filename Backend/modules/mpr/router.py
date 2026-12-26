from fastapi import APIRouter, Depends
from core.security import *
from .models import *
from .service import *

router = APIRouter(
    prefix="/api",
    tags=["MPR Module"]
)


@router.get("/generate-mpr")
async def generate_mpr_report(
    month,
    current_user=Depends(get_current_user),
    overwrite: bool = Query(False, description="Overwrite existing MPR records for the month")
):
    """Generate MPR report for a specific month"""
    return await generate_mpr_service(month, current_user, overwrite)


@router.get("/get-mpr-report")
async def get_all_mpr_reports(current_user=Depends(get_current_user)):
    """Get all MPR reports"""
    return await get_all_mpr_reports_service(current_user)