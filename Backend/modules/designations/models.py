from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date

class DesignationCreate(BaseModel):
    designation_name: str
    designation_description: str
    department: str
    is_active: bool

class DesignationUpdate(BaseModel):
    designation_id: int
    designation_name: str
    designation_description: str
    department: str
    is_active: bool

class DesignationDelete(BaseModel):
    designation_id: int
