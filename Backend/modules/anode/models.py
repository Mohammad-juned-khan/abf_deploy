from pydantic import BaseModel
from typing import List, Optional


class UpdateAnodeOCR(BaseModel):
    sn: int 
    anode_ocr_number: str

class UpdateAnodePacket(BaseModel):
    sn: int 
    packet_no: str
    anode_ocr_number: List[str]


class AnodeZones(BaseModel):
    zones: List[str]
