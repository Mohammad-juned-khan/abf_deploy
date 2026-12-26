from core.security import *
from core.database import *
from .models import *
from .service import *
from typing import Union
from fastapi.responses import  StreamingResponse
import io,csv
from fastapi import Query




async def insert_mpr_record(month: str, data: dict):
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            """
            INSERT INTO mpr_report (
                month,
                section_maintenance,
                er_cleaning,
                burner_stand_casting,
                folding_damper_repaired,
                tc_stand_casting,
                zpr_stand_casting,
                tpr_stand_casting,
                corbel_casting,
                peephole_cover_replacement,
                top_block_replace,
                head_wall_repair,
                bottom_slab_changed
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
            ON CONFLICT (month) DO NOTHING
            RETURNING *;
            """,
            month,
            data["section_maintenance_count"],
            data["er_cleaning_count"],
            data["burner_stand_casting_count"],
            data["folding_damper_repaired_count"],
            data["tc_stand_casting_count"],
            data["zpr_stand_casting_count"],
            data["tpr_stand_casting_count"],
            data["corbel_casting_count"],
            data["peephole_cover_casting_count"],
            data["top_block_replace_count"],
            data["head_wall_repair_count"],
            data["bottom_slab_changed_count"]
        )
        if row:
            return dict(row)


async def generate_mpr_service(month: str = Query(..., description="YYYY-MM"),current_user=Depends(require_permission("generate_report")), overwrite: bool = Query(False, description="Overwrite existing MPR"),):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            # 🔍 Check if MPR exists
            exists = await conn.fetchval(
                "SELECT 1 FROM mpr_report WHERE month = $1",
                month
            )

            if exists and not overwrite:
                # ❌ Tell frontend to show confirmation popup
                raise HTTPException(
                    status_code=409,
                    detail="MPR for this month already exists. Confirm overwrite."
                )

            if exists and overwrite:
                # 🧹 Remove old record
                await conn.execute(
                    "DELETE FROM mpr_report WHERE month = $1",
                    month
                )

    async with pool.acquire() as conn:

        # -------- DPR aggregation --------
        dpr_sql = """
            SELECT
                SUM(count_sec_maintenance) AS section_maintenance_count,
                SUM(count_er_cleaning) AS er_cleaning_count,
                SUM(folding_damper_repair_nos) AS folding_damper_repaired_count,
                SUM(corbel_plate_count) AS corbel_casting_count,
                SUM(peep_hole_cover_replacement) AS peephole_cover_casting_count,
                SUM(top_block_count) AS top_block_replace_count,
                SUM(headwall_casting_count) AS head_wall_repair_count,
                SUM(bottom_slab_count) AS bottom_slab_changed_count,
                SUM(burner_casting_nos) AS burner_stand_casting_count
            
            FROM dpr_report
            WHERE TO_CHAR(date,'YYYY-MM') = $1;
        """

        dpr = await conn.fetchrow(dpr_sql, month)

        # -------- STAND SHEET aggregation --------
        stand_sql = """
            SELECT
                SUM(tc_stand) AS tc_stand_casting_count,
                SUM(zbr_stand) AS zpr_stand_casting_count,
                SUM(tpr_stand) AS tpr_stand_casting_count
            FROM stand_sheet
            WHERE TO_CHAR(date,'YYYY-MM') = $1;
        """

        stand = await conn.fetchrow(stand_sql, month)

    # Build final dictionary
    mpr_data = {
        "section_maintenance_count": dpr["section_maintenance_count"] or 0,
        "er_cleaning_count": dpr["er_cleaning_count"] or 0,
        
        "folding_damper_repaired_count": dpr["folding_damper_repaired_count"] or 0,

        "corbel_casting_count": dpr["corbel_casting_count"] or 0,
        "peephole_cover_casting_count": dpr["peephole_cover_casting_count"] or 0,
        "top_block_replace_count": dpr["top_block_replace_count"] or 0,
        "head_wall_repair_count": dpr["head_wall_repair_count"] or 0,
        "bottom_slab_changed_count": dpr["bottom_slab_changed_count"] or 0,

        "tc_stand_casting_count": stand["tc_stand_casting_count"] or 0,
        "burner_stand_casting_count": dpr["burner_stand_casting_count"] or 0,
        "zpr_stand_casting_count": stand["zpr_stand_casting_count"] or 0,
        "tpr_stand_casting_count": stand["tpr_stand_casting_count"] or 0
    }

    await insert_mpr_record(month, mpr_data)


    return {"message": "MPR generated successfully"}


async def get_all_mpr_reports_service(current_user=Depends(require_permission("view_reports"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT * FROM mpr_report
            ORDER BY month DESC;
        """)
        return rows