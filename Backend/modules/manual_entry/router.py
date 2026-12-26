from fastapi import APIRouter, Depends
from core.security import *

from .models import *

from .service import *

router = APIRouter(
    prefix="/api",
    tags=["Manual Entry Module"]
)

@router.get("/shift-master")
async def get_shifts():
    return await get_shifts_service()

@router.get("/section-master")
async def get_all_sections():
    return await get_all_sections_service()
    
@router.get("/headwall-master")
async def get_all_headwalls():
    return await get_all_headwalls_service()


@router.get("/corbel-side-master")
async def get_corbel_side_master():
    return await get_corbel_side_master_service()

@router.get("/get-section-maintenance")
async def get_all_section_maintenance(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_section_maintenance_service(current_user)

@router.post("/section-maintenance")
async def create_section_maintenance(data: SectionMaintenanceModel, current_user=Depends(require_permission("create_manual_record"))):
    return await create_section_maintenance_service(data, current_user)

@router.put("/section-maintenance/{record_id}")
async def update_section_maintenance(record_id: int, data: SectionMaintenanceUpdate,current_user=Depends(require_permission("edit_manual_record"))):
    return await update_section_maintenance_service(record_id, data, current_user)

@router.delete("/section-maintenance/delete-by-date-shift")
async def delete_by_date_shift(data: DeleteByDateShift, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_by_date_shift_service(data, current_user)


@router.get("/get-er-cleaning")
async def get_all_er_cleaning(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_er_cleaning_service(current_user)

@router.post("/er-cleaning")
async def create_er_cleaning(data: ERCleaningCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_er_cleaning_service(data, current_user)
@router.put("/er-cleaning/{cleaning_id}")
async def update_er_cleaning(cleaning_id: int, data: ERCleaningUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_er_cleaning_service(cleaning_id, data, current_user)

@router.delete("/er-cleaning/delete-by-date-shift")
async def delete_er_cleaning_by_date_shift(data: ERCleaningDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_er_cleaning_by_date_shift_service(data, current_user)


@router.get("/get-top-block")
async def get_all_top_blocks(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_top_blocks_service(current_user)

@router.post("/create-top-block")
async def create_top_block(data: TopBlockCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_top_block_service(data, current_user)

@router.put("/top-block/{record_id}")
async def update_top_block(record_id: int, data: TopBlockUpdate,   current_user=Depends(require_permission("edit_manual_record"))):
    return await update_top_block_service(record_id, data, current_user)


@router.delete("/top-block/delete-by-date-shift")
async def delete_top_block_by_date_shift(data: TopBlockDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_top_block_by_date_shift_service(data, current_user)


@router.get("/get-headwall-casting")
async def get_all_headwall_casting(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_headwall_casting_service(current_user)


@router.post("/create-headwall-casting")
async def create_headwall_casting(data: HeadwallCastingCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_headwall_casting_service(data, current_user)


@router.put("/headwall-casting/{record_id}")
async def update_headwall_casting(record_id: int, data: HeadwallCastingUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_headwall_casting_service(record_id, data, current_user)


@router.delete("/headwall-casting/delete-by-date-shift")
async def delete_headwall_casting(data: HeadwallCastingDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_headwall_casting_service(data, current_user)

@router.get("/get-bottom-slab")
async def get_all_bottom_slab(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_bottom_slab_service(current_user)

@router.post("/create-bottom-slab")
async def create_bottom_slab(data:BottomSlabCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_bottom_slab_service(data, current_user)

@router.put("/bottom-slab/{record_id}")
async def update_bottom_slab(record_id: int, data:BottomSlabUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_bottom_slab_service(record_id, data, current_user)

@router.delete("/bottom-slab/delete-by-date-shift")
async def delete_bottom_slab(data:BottomSlabDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_bottom_slab_service(data, current_user)


@router.get("/get-corbel-u-plate")
async def get_all_corbel_u_plate(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_corbel_u_plate_service(current_user)

@router.post("/create-corbel-u-plate")
async def create_corbel_u_plate(data:CorbelUPlateCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_corbel_u_plate_service(data, current_user)

@router.put("/corbel-u-plate/{record_id}")
async def update_corbel_u_plate(record_id: int, data:CorbelUPlateUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_corbel_u_plate_service(record_id, data, current_user)

@router.delete("/corbel-u-plate/delete-by-date-shift")
async def delete_corbel_u_plate(data:CorbelUPlateDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_corbel_u_plate_service(data, current_user)

@router.get("/get-cast-iron-ring")
async def get_all_cast_iron_ring(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_cast_iron_ring_service(current_user)


@router.post("/create-cast-iron-ring")
async def create_cast_iron_ring(data: CastIronRingCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_cast_iron_ring_service(data, current_user)

@router.put("/cast-iron-ring/{record_id}")
async def update_cast_iron_ring(record_id: int, data: CastIronRingUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_cast_iron_ring_service(record_id, data, current_user)


@router.delete("/cast-iron-ring/delete-by-date-shift")
async def delete_cast_iron_ring(data: CastIronRingDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_cast_iron_ring_service(data, current_user)


@router.get("/get-peep-hole-cover")
async def get_all_peep_hole_cover(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_peep_hole_cover_service(current_user)

@router.post("/create-peep-hole-cover")
async def create_peep_hole_cover(data: PeepHoleCoverCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_peep_hole_cover_service(data, current_user)

@router.put("/peep-hole-cover/{record_id}")
async def update_peep_hole_cover(record_id: int, data: PeepHoleCoverUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_peep_hole_cover_service(record_id, data, current_user)

@router.delete("/peep-hole-cover/delete-by-date-shift")
async def delete_peep_hole_cover(data: PeepHoleCoverDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_peep_hole_cover_service(data, current_user)

@router.get("/get-stand-sheet")
async def get_all_stand_sheet(current_user=Depends(require_permission("view_manual_record"))):
    return await get_stand_sheet_service(current_user)


@router.post("/create-stand-sheet")
async def create_stand_sheet(data: StandSheetBase, current_user=Depends(require_permission("create_manual_record"))):
    return await create_stand_sheet_service(data, current_user)


@router.put("/stand-sheet/{id}")
async def update_stand_sheet(id: int, data: StandSheetUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_stand_sheet_service(id, data, current_user)


@router.delete("/stand-sheet")
async def delete_stand_sheet(data: StandSheetDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_stand_sheet_service(data, current_user)

@router.get("/get-burner-casting")
async def get_all_burner_casting(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_burner_casting_service(current_user)

@router.post("/burner-casting")
async def create_burner_casting(data: BurnerCastingModel, current_user=Depends(require_permission("create_manual_record"))):
    return await create_burner_casting_service(data, current_user)

@router.put("/burner-casting/{record_id}")
async def update_burner_casting(record_id: int, data: BurnerCastingUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_burner_casting_service(record_id, data, current_user)

@router.delete("/burner-casting/delete-by-date-shift")
async def delete_burner_casting(data: BurnerCastingDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_burner_casting_by_date_shift_service(data, current_user)


@router.get("/get-folding-damper-repair")
async def get_folding_damper_repair(current_user=Depends(require_permission("view_manual_record"))):
    return await get_all_folding_damper_repair_service(current_user)

@router.post("/folding-damper-repair")
async def create_folding_damper_repair(data: FoldingDamperModel, current_user=Depends(require_permission("create_manual_record"))):
    return await create_folding_damper_repair_service(data, current_user)

@router.put("/folding-damper-repair/{record_id}")
async def update_folding_damper_repair(record_id: int, data: FoldingDamperUpdate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_folding_damper_repair_service(record_id, data, current_user)

@router.delete("/folding-damper-repair/delete-by-date-shift")
async def delete_folding_damper_repair(data: FoldingDamperDelete, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_folding_damper_repair_service(data, current_user)


@router.get("/fluewall-replacement-history")
async def get_fluewall_replacement_history(current_user=Depends(require_permission("view_manual_record"))):
    return await get_fluewall_replacement_history_service(current_user)
@router.post("/fluewall-replacement-history")
async def create_fluewall_replacement_history(data: FluewallReplacementCreate, current_user=Depends(require_permission("create_manual_record"))):
    return await create_fluewall_replacement_history_service(data, current_user)

@router.put("/fluewall-replacement-history/{record_id}")
async def update_fluewall_replacement_history(record_id: int, data: FluewallReplacementCreate, current_user=Depends(require_permission("edit_manual_record"))):
    return await update_fluewall_replacement_history_service(record_id, data, current_user)

@router.delete("/fluewall-replacement-history/delete-by-section-generation")
async def delete_fluewall_replacement_history(data: DeleteBySectionGeneration, current_user=Depends(require_permission("delete_manual_record"))):
    return await delete_by_section_generation_service(data, current_user)