from pydantic import BaseModel
from typing import  List





class ActivityReq(BaseModel):
    date: str                  # "dd-mm-yyyy"
    sections: List[int]        # NOW A LIST – this is the key change
    name: str
    shifts: List[str]          # or whatever type your shifts are


class RescheduleReq(BaseModel):
    date: str
    sections: list[int]