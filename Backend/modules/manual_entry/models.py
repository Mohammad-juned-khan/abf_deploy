from pydantic import BaseModel
from datetime import date
from typing import List, Optional


class SectionMaintenanceModel(BaseModel):
    date: date
    shift: str
    sections: List[int]
    comment: Optional[str] = None

class SectionMaintenanceUpdate(BaseModel):
    date: date
    shift: str
    section: int
    comment: Optional[str] = None

class DeleteByDateShift(BaseModel):
    date: date
    shift: str

class ERCleaningCreate(BaseModel):
    date: date
    shift: str
    sections: List[int]
    comment: Optional[str] = None

class ERCleaningUpdate(BaseModel):
    date: date
    shift: str
    section: List[int]
    comment: Optional[str] = None

class ERCleaningDelete(BaseModel):
    date: date
    shift: str

class BurnerCastingModel(BaseModel):
    date: date
    shift: str
    sections: List[int]
    burner_casting_count: int
    comment: Optional[str] = None

class BurnerCastingUpdate(BaseModel):
    date: date
    shift: Optional[str] = None
    sections: List[int]
    burner_casting_count: int
    comment: Optional[str] = None
class BurnerCastingDelete(BaseModel):
    date: date
    shift: str

class TopBlockCreate(BaseModel):
    date: date
    shift: str
    sections: List[int]
    fluewall_no: int
    comment: Optional[str] = None

class TopBlockUpdate(BaseModel):
    date: date
    shift: str
    sections: List[int]
    fluewall_no: int
    comment: Optional[str] = None

class TopBlockDelete(BaseModel):
    date: date     # required
    shift: str

class HeadwallCastingCreate(BaseModel):
    date: date
    shift: str
    headwall_no: str
    block_no:int
    comment: Optional[str] = None

class HeadwallCastingUpdate(BaseModel):
    date: date
    shift: str
    headwall_no: str
    block_no: int
    comment: Optional[str] = None

class HeadwallCastingDelete(BaseModel):
    date: date
    shift: str

class BottomSlabCreate(BaseModel):
    date: date
    shift: str
    sections: List[int]
    pit_fluewall: int  # or pit_no
    comment: Optional[str] = None

class BottomSlabUpdate(BaseModel):
    date: date 
    shift: str
    sections: List[int]
    pit_fluewall: int
    comment: Optional[str] = None


class BottomSlabDelete(BaseModel):
    date: date
    shift: str

class CorbelUPlateCreate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    side: str
    comment: Optional[str] = None

class CorbelUPlateUpdate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    side: str
    comment: Optional[str] = None


class CorbelUPlateDelete(BaseModel):
    date: date
    shift: str

class CastIronRingCreate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    fluewall_no: int
    top_block_no: int
    replacement_count: int
    comment: Optional[str] = None

class CastIronRingUpdate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    fluewall_no:int
    top_block_no: int
    replacement_count: int
    comment: Optional[str] = None


class CastIronRingDelete(BaseModel):
    date: date
    shift: str

class PeepHoleCoverCreate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    replacement_count: int
    comment: Optional[str] = None

class PeepHoleCoverUpdate(BaseModel):
    date: date
    shift: str
    section_no: List[int]
    replacement_count: int
    comment: Optional[str] = None

class PeepHoleCoverDelete(BaseModel):
    date: date
    shift: str
class StandSheetBase(BaseModel):
    date: date
    shift: str
    tc_stand: int
    tpr_stand: int
    zbr_stand: int
    comment: Optional[str] = None


class StandSheetUpdate(BaseModel):
    date: date
    shift: str
    tc_stand: int 
    tpr_stand:int
    zbr_stand:int
    comment: Optional[str] = None

class StandSheetDelete(BaseModel):
    date: date
    shift: str

class FoldingDamperModel(BaseModel):
    date: date
    shift: str
    sections: List[int]   # multiple dampers
    comment: Optional[str] = None

class FoldingDamperUpdate(BaseModel):
    date: date
    shift: Optional[str] = None
    sections: Optional[List[int]] = None
    comment: Optional[str] = None

class FoldingDamperDelete(BaseModel):
    date: date
    shift: str

class FluewallReplacementCreate(BaseModel):
    section_no: int
    fluewall_no: int
    generation_no: int
    previous_replacement_date: date
    comment: Optional[str] = None

class FluewallReplacementUpdate(BaseModel):
    section_no: Optional[int] = None
    fluewall_no: Optional[int] = None
    generation_no: Optional[int] = None
    previous_replacement_date: Optional[date] = None
    comment: Optional[str] = None

class DeleteBySectionGeneration(BaseModel):
    section_no: int
    fluewall_no:int