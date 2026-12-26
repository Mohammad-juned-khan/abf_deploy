from fastapi import APIRouter, Depends
from core.security import *
from .models import *
from .service import *

router = APIRouter(
    prefix="/api",
    tags=["DPR Module"]
)


@router.get("/generate-report")
async def generate_report(current_user=Depends(get_current_user), overwrite: bool = Query(False, description="Overwrite existing DPR records for yesterday")):
    """Generate DPR report for yesterday"""
    return await generate_report_service(current_user, overwrite)

@router.get("/get-dpr-report")
async def get_dpr_report(current_user=Depends(get_current_user)):
    """Get DPR report for yesterday"""
    return await get_all_dpr_reports_service(current_user)


@router.get("/custom-dpr-report")
async def get_custom_dpr_report(
    current_user=Depends(get_current_user),
    start_date: date = Query(..., description="Start date for the report"),
    end_date: date = Query(..., description="End date for the report")
):
    """Get custom DPR report for a date range"""
    return await get_dpr_report_service(current_user, start_date, end_date)

@router.put("/edit-dpr-report")
async def edit_dpr_report(
    data: DPREditModel,
   ):
    """Edit DPR report for a specific date"""
    return await edit_dpr_report_service(data)