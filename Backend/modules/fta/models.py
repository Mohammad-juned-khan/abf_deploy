from pydantic import BaseModel
from datetime import date
from typing import Optional


class FTACreate(BaseModel):
    fta_name: str
    fta_description: str
    section: int
    is_active: bool

class FTAUpdate(BaseModel):
    fta_id: int
    fta_name: str
    fta_description: str
    section: int
    is_active: bool

class FTAInput(BaseModel):
    fta_id: int

class InstantMaintenanceRequest(BaseModel):
    reason: Optional[str] = None

class ScheduledMaintenanceRequest(BaseModel):
    maintenance_date: date
    reason: Optional[str] = None

class ResolveMaintenanceRequest(BaseModel):
    post_maintenance_status: Optional[str] = "Resolved"
    remarks: Optional[str] = None