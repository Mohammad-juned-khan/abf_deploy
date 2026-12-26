from pydantic import BaseModel
from datetime import date
from typing import Optional


class SectionRemarkCreate(BaseModel):
    section: int
    remark_date: date      # yyyy-mm-dd
    remark_text: str
