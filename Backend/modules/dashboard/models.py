from pydantic import BaseModel
from typing import List, Optional


class DashboardShiftResponse(BaseModel):
    shift_type: str
    shift_timing: str
    today_date: str
    current_time: str

class DefectTypesResponse(BaseModel):
    total_defects: int
    defect_types: List[dict]

class DetectionSourceResponse(BaseModel):
    total_sources: int
    detection_sources: List[dict]

class StatusResponse(BaseModel):
    total_status: int
    maintenance_status: List[dict]

class LocationTypesResponse(BaseModel):
    total_locations: int
    location_types: List[dict]
