from pydantic import BaseModel
from datetime import date
from typing import Optional




class RoverInstantMaintenanceRequest(BaseModel):
    reason: Optional[str] = None

class RoverScheduledMaintenanceRequest(BaseModel):
    maintenance_date: date
    reason: Optional[str] = None

class ResolveMaintenanceRequest(BaseModel):
    post_maintenance_status: Optional[str] = "Resolved"
    remarks: Optional[str] = None

class RoverInitiateRequest(BaseModel):
    operator_name: str
    shift_name: str
    section_no: int
    comment: Optional[str] = None

class RoverInitiationUpdateRequest(BaseModel):
    operator_name: Optional[str] = None
    shift_name: Optional[str] = None
    section_no: Optional[int] = None
    comment: Optional[str] = None