from pydantic import BaseModel
from datetime import date
from typing import List, Optional

class DPREditModel(BaseModel):
    date: date
    shift: str
    section_maintenance: Optional[List[str]] = None
    er_cleaning_sections: Optional[List[str]] = None
    bottom_slab_replacement: Optional[List[str]] = None
    top_block_replacement: Optional[List[str]] = None
    corbel_u_plate_sections: Optional[List[str]] = None
    headwall_casting_sections: Optional[List[str]] = None
    top_maintenance_cast_iron_ring: Optional[List[str]] = None
    burner_casting_nos: Optional[int] = None
    folding_damper_repair_nos: Optional[int] = None
    peephole_cover_replacement: Optional[int] = None