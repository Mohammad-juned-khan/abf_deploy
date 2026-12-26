from fastapi import APIRouter, Depends
from core.security import *
from .service import *

router = APIRouter(
    prefix="/api",
    tags=["Master DB Module"]
)


@router.get("/reports/mpr-table")
async def get_mpr_table_service(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_mpr_recent_reports_service(month, year, start_date, end_date)


@router.get("/reports/dpr-table")
async def get_dpr_table_service(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_dpr_recent_reports_service(month, year, start_date, end_date)

@router.get("/fta-defects-table")
async def get_fta_defects_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_fta_defect_by_month_service(month, year, start_date, end_date)

@router.get("/rover-defects-table")
async def get_rover_defects_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_rover_defect_by_month_service(month, year, start_date, end_date)
@router.get("/users_table")
async def get_users_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_user_table_service(month, year, start_date, end_date)
@router.get("/bottom-slab-replacement-table")
async def get_bottom_slab_replacement_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_bottom_slab_replacement_service(month, year, start_date, end_date)

@router.get("/burner-casting-table")
async def get_burner_casting_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_burner_casting_service(month, year, start_date, end_date)

@router.get("/cast-iron-ring-replacement-table")
async def get_cast_iron_ring_replacement_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_cast_iron_ring_service(month, year, start_date, end_date)

@router.get("/corbel-u-plate-casting-table")
async def get_corbel_u_plate_casting_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_corbel_u_plate_casting_service(month, year, start_date, end_date)


@router.get("/er-cleaning-table")
async def get_er_cleaning_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_er_cleaning_service(month, year, start_date, end_date)


@router.get("/folding-damper-repair-table")
async def get_folding_damper_repair_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_folding_damper_service(month, year, start_date, end_date)

@router.get("/headwall-casting-table")
async def get_headwall_casting_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_headwall_casting_service(month, year, start_date, end_date)

@router.get("/peep-hole-cover-replacement-table")
async def get_peep_hole_cover_replacement_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_peep_hole_cover_service(month, year, start_date, end_date)

@router.get("/section-maintenance-table")
async def get_section_maintenance_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_section_maintenance_service(month, year, start_date, end_date)

@router.get("/stand-sheet-table")
async def get_stand_sheet_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_stand_sheet_service(month, year, start_date, end_date)



@router.get("/top-block-replacement-table")
async def get_top_block_replacement_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_top_block_service(month, year, start_date, end_date)

@router.get("/get-anode-details-table")
async def get_anode_details_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_anode_details_service(month, year, start_date, end_date)

@router.get("/get-anode-packet-details-table")
async def get_anode_packet_details_table(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
):
    return await get_anode_packet_details_service(month, year, start_date, end_date)

@router.get("/fluewall-replacement-history-table")
async def get_fluewall_replacement_history(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
):
     return await get_fluewall_replacement_history_service(month, year, start_date, end_date)



@router.get("/fluewall-health-conditions")
async def get_fluewall_health_conditions(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
):
     return await get_fluewall_health_conditions_service(month, year, start_date, end_date)


@router.get("/fluewall-health-datewise")
async def get_fluewall_health_datewise(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
):
     return await get_fluewall_health_datewise_service(month, year, start_date, end_date)


@router.get("/fluewall-health-scores")
async def get_fluewall_health_scores(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
):
     return await get_fluewall_health_scores_service(month, year, start_date, end_date)
