from fastapi import APIRouter, Depends
from core.security import *
from .models import *
from .service import *

router = APIRouter(
    prefix="/api",
    tags=["Core health Report Module"]
)

@router.get("/report/json/{section}")
async def get_report_json(section: int,year:int  | None = None):
    return await get_report_json_service(section,year)

@router.get("/report/summary")
async def get_section_fw_summary():
    return await get_section_fw_summary_service()

@router.get("/report/condition-stats")
async def get_condition_statistics():
    return await get_condition_statistics_service()

@router.get("/report/yearly-summary")
async def get_yearly_section_summary():
    return await get_yearly_section_summary_service()

@router.get("/report/score-legend")
async def get_score_legend():
    return await get_score_legend_service()

@router.post("/report/remarks")
async def add_section_remark(payload: SectionRemarkCreate):
    return await add_section_remark_service(payload)

@router.get("/report/excel/{section}")
async def generate_excel_report(section:int):
    return await generate_excel_report_service(section)