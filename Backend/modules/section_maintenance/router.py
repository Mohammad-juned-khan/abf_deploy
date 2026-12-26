from fastapi import APIRouter, Depends

from core.security import require_permission
from .service import get_upcoming_maintenance_service

router = APIRouter(
    prefix="/api",
    tags=["Section Maintenance"]
)


@router.get("/section-maintenance/upcoming")
async def get_upcoming_maintenance(
    current_user=Depends(require_permission("view_manual_record"))
):
    return await get_upcoming_maintenance_service(current_user)
