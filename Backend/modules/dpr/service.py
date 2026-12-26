

from core.security import *
from core.database import *
from .models import *

from .service import *
from typing import Union
from fastapi.responses import  StreamingResponse
import io,csv
from fastapi import Query
SHIFTS = ["A", "B", "C"]


async def get_last_record_date():
    pool = await get_pool()
    async with pool.acquire() as conn:
        return await conn.fetchval("SELECT MAX(date) FROM dpr_report;")

async def get_section_maintenance_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            """
            SELECT 
                COUNT(NULLIF(section, 0)) AS count,
                ARRAY_AGG(section ORDER BY section) AS sections
            FROM section_maintenance
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return {
            "count": row["count"],
            "sections": row["sections"] or []
        }

async def get_er_cleaning_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            """
            SELECT 
                COUNT(NULLIF(section, 0)) AS count,
                ARRAY_AGG(section ORDER BY section) AS sections
            FROM er_cleaning
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return {
            "count": row["count"],
            "sections": row["sections"] or []
        }

async def get_bottom_slab_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchval(
            """
            SELECT ARRAY_AGG('(' || section || ',' || pit_fluewall || ')' ORDER BY section)
            FROM bottom_slab_replacement
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return arr or []

async def get_top_block_replacement_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchval(
            """
            SELECT ARRAY_AGG('(' || section || ',' || fluewall_no || ')' ORDER BY section)
            FROM top_block_replacement
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return arr or []

async def get_corbel_u_plate_casting_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchval(
            """
            SELECT ARRAY_AGG(section_no ORDER BY section_no)
            FROM corbel_u_plate_casting
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return arr or []

async def get_headwall_casting_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchval(
            """
            SELECT ARRAY_AGG(headwall_no || '(' || COALESCE(block_no::text,'') || ')' ORDER BY headwall_no)
            FROM headwall_casting
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return arr or []

async def get_peep_hole_cover_replacement_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        value = await conn.fetchval(
            """
            SELECT COALESCE(SUM(replacement_count), 0)
            FROM peep_hole_cover_replacement
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return value or 0

async def get_burner_casting_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        value = await conn.fetchval(
            """
            SELECT COALESCE(SUM(burner_casting_count), 0)
            FROM burner_casting
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return value or 0




async def get_folding_damper_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchval(
            """
            SELECT ARRAY_AGG(section_no ORDER BY section_no)
            FROM folding_damper_repair
            WHERE date = $1 AND TRIM(shift) = $2;
            """,
            current_date, shift
        )
        return arr or []

async def get_cast_iron_ring_replacement_info(current_date: date, shift: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        arr = await conn.fetchrow(
            """
            SELECT
                COUNT(DISTINCT section_no) AS count,
                ARRAY_AGG(
                    section_no || ' (' || replacement_count || ')'
                    ORDER BY section_no
                ) AS sections
            FROM cast_iron_ring_replacement
            WHERE date = $1
              AND TRIM(shift) = $2;
            """,
            current_date,
            shift
        )

        # ✅ normalize NULL → []
        return {
            "count": arr["count"] if arr else 0,
            "sections": arr["sections"] or []
        }


def count_pairs(text: str) -> int:
    """
    Counts (x,y) pairs inside a string using list comprehension.
    """
    if not text or text.strip() == "":
        return 0
    
    # Split into parts
    parts = [p.strip() for p in text.split(",")]

    # Rebuild pairs correctly
    pairs = []
    buffer = ""

    for part in parts:
        if "(" in part and ")" in part:
            pairs.append(part.strip())
        else:
            # rebuild broken pieces like "(7" and "9)"
            if "(" in part:
                buffer = part
            elif ")" in part:
                buffer += "," + part
                pairs.append(buffer.strip())
                buffer = ""
            else:
                buffer += "," + part

    return len([p for p in pairs if "(" in p and ")" in p])
def compute_count_from_string(value: str) -> int:
    if not value or value.strip() == "":
        return 0
    parts = [v.strip() for v in value.split(",") if v.strip()]
    return len(parts)


def to_text(value: Optional[Union[str, List[str]]]) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, list):
        return ", ".join(value)
    return str(value)

async def insert_report_record(record_date: date, shift: str, data: dict):
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute(
            """
           INSERT INTO dpr_report (
            date, shift,
            count_sec_maintenance,
            section_maintenance,
            er_cleaning_sections,
            count_er_cleaning,
            bottom_slab_replacement,
            top_block_replacement,
            corbel_u_plate_sections,
            headwall_casting_sections,
            peep_hole_cover_replacement,
            burner_casting_nos,
            folding_damper_repair_nos,
            top_maintenance_cast_iron_ring,
            bottom_slab_count,
            top_block_count,
            corbel_plate_count,
            headwall_casting_count
        )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)


            ON CONFLICT (date, shift) DO NOTHING;
            """,
            record_date,
            shift,
            data["Count_Sec_Maintenenace"],
            data["Section_maintainance_Number"],
            data["ER_Cleaning_Section_Number"],
            data["Count_ER_Cleaning"],
            data["Bottom_slab_Replacement"],
            data["Top_Block_Replacement"],
            data["Corbel_U_Plate_Casting"],
            data["Headwall_Casting"],
            data["Peep_Hole_Cover_Replacement"],
            data["Burner_Casting_Nos"],
            data["Folding_damper_Repair_Nos"],
            data["Cast_Iron_Ring_Replacement"],
            data["bottom_slab_count"],
            data["top_block_count"],
            data["corbel_plate_count"],
            data["headwall_casting_count"]
        )



async def generate_report_service(
    current_user=Depends(require_permission("generate_report")),
    overwrite: bool = Query(False, description="Overwrite existing DPR records for yesterday")
):
    today = datetime.now().date()
    yesterday = today - timedelta(days=1)

    pool = await get_pool()
    async with pool.acquire() as conn:
        # 🔍 Check if DPR records already exist for yesterday
        existing_count = await conn.fetchval(
            """
            SELECT COUNT(*)
            FROM dpr_report
            WHERE date = $1
            """,
            yesterday
        )

        if existing_count > 0 and not overwrite:
            # ❌ Tell frontend to show confirmation popup
            raise HTTPException(
                status_code=409,
                detail=f"DPR for this day already exists. Confirm overwrite."
            )

        if existing_count > 0 and overwrite:
            # 🧹 Remove old records for yesterday
            async with conn.transaction():
                deleted = await conn.execute(
                    """
                    DELETE FROM dpr_report
                    WHERE date = $1
                    """,
                    yesterday
                )
                logger.info(f"Deleted existing DPR records for {yesterday}: {deleted}")

    # Generate reports for yesterday only
    for shift in SHIFTS:
        sec_data = await get_section_maintenance_info(yesterday, shift)
        er_data = await get_er_cleaning_info(yesterday, shift)
        bottom = await get_bottom_slab_info(yesterday, shift)
        topblock = await get_top_block_replacement_info(yesterday, shift)
        corbel = await get_corbel_u_plate_casting_info(yesterday, shift)
        headwall = await get_headwall_casting_info(yesterday, shift)
        peep = await get_peep_hole_cover_replacement_info(yesterday, shift)
        burner = await get_burner_casting_info(yesterday, shift)
        folding = await get_folding_damper_info(yesterday, shift)
        cast_iron = await get_cast_iron_ring_replacement_info(yesterday, shift)

        bottom_str = ", ".join(map(str, bottom))
        topblock_str = ", ".join(map(str, topblock))
        corbel_str = ", ".join(map(str, corbel))
        headwall_str = ", ".join(map(str, headwall))

        data = {
            "Count_Sec_Maintenenace": sec_data["count"],
            "Section_maintainance_Number": ", ".join(map(str, sec_data["sections"])),
            "Count_ER_Cleaning": er_data["count"],
            "ER_Cleaning_Section_Number": ", ".join(map(str, er_data["sections"])),
            "Cast_Iron_Ring_Replacement": ", ".join(map(str, cast_iron["sections"])),

            "Bottom_slab_Replacement": bottom_str,
            "Top_Block_Replacement": topblock_str,
            "Corbel_U_Plate_Casting": corbel_str,
            "Headwall_Casting": headwall_str,

            "Peep_Hole_Cover_Replacement": peep,
            "Burner_Casting_Nos": burner,
            "Folding_damper_Repair_Nos": len(folding),

            "bottom_slab_count": count_pairs(bottom_str),
            "top_block_count": count_pairs(topblock_str),
            "corbel_plate_count": compute_count_from_string(corbel_str),
            "headwall_casting_count": count_pairs(headwall_str)
        }

        await insert_report_record(yesterday, shift, data)

    return {
        "message": "DPR Report Generated Successfully",
        "date": yesterday.strftime('%d-%m-%Y'),
        "shifts_generated": len(SHIFTS),
        "overwritten": overwrite and existing_count > 0
    }

async def get_all_dpr_reports_service(current_user=Depends(require_permission("view_reports"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT id , 
                TO_CHAR(date, 'DD-MM-YYYY') AS date, 
                                shift, count_sec_maintenance,
                                section_maintenance,
                                er_cleaning_sections,
                                count_er_cleaning,
                                bottom_slab_replacement,
                                top_block_replacement,
                                corbel_u_plate_sections,
                                headwall_casting_sections,
                                peep_hole_cover_replacement,
                                burner_casting_nos,
                                folding_damper_repair_nos,
                                bottom_slab_count,
                                top_block_count,
                                corbel_plate_count,
                                headwall_casting_count,
                                top_maintenance_cast_iron_ring
                                FROM dpr_report
                                 ORDER BY id DESC;
        """)
        return rows


async def get_dpr_report_service(
    start_date,
    end_date,
    current_user=Depends(require_permission("view_reports"))
    
):

    query = """
        SELECT *
        FROM public.dpr_report
        WHERE date BETWEEN $1 AND $2
        ORDER BY id ASC;
    """
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(query, start_date, end_date)

    if not rows:
        return {"message": "No records found"}

    headers = list(rows[0].keys())

    csv_buffer = io.StringIO()
    writer = csv.writer(csv_buffer)
    writer.writerow(headers)

    for row in rows:
        writer.writerow(row.values())

    csv_buffer.seek(0)

    filename = f"dpr_report_{start_date}_to_{end_date}.csv"

    return StreamingResponse(
        iter([csv_buffer.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


async def edit_dpr_report_service(data):
    pool = await get_pool()

    async with pool.acquire() as conn:
        async with conn.transaction():

            existing = await conn.fetchrow(
                "SELECT id FROM dpr_report WHERE date = $1 AND shift = $2",
                data.date,
                data.shift
            )
            if not existing:
                raise HTTPException(status_code=404, detail="DPR record not found")

            # 🔁 Convert lists → TEXT
            section_maintenance_text = to_text(data.section_maintenance)
            er_cleaning_text = to_text(data.er_cleaning_sections)
            bottom_slab_text = to_text(data.bottom_slab_replacement)
            top_block_text = to_text(data.top_block_replacement)
            corbel_text = to_text(data.corbel_u_plate_sections)
            headwall_text = to_text(data.headwall_casting_sections)
            top_maintenance_cast_iron_ring_text = to_text(data.top_maintenance_cast_iron_ring)

            # 🔢 AUTO-CALCULATE COUNTS (NEW + EXISTING)
            count_sec_maintenance = compute_count_from_string(section_maintenance_text)
            count_er_cleaning = compute_count_from_string(er_cleaning_text)
            bottom_slab_count = count_pairs(bottom_slab_text)
            top_block_count = count_pairs(top_block_text)
            corbel_plate_count = compute_count_from_string(corbel_text)
            headwall_casting_count = count_pairs(headwall_text)

            query = """
                UPDATE dpr_report
                SET
                    section_maintenance = COALESCE($1, section_maintenance),
                    er_cleaning_sections = COALESCE($2, er_cleaning_sections),

                    count_sec_maintenance = COALESCE($3, count_sec_maintenance),
                    count_er_cleaning = COALESCE($4, count_er_cleaning),

                    bottom_slab_replacement = COALESCE($5, bottom_slab_replacement),
                    top_block_replacement = COALESCE($6, top_block_replacement),
                    corbel_u_plate_sections = COALESCE($7, corbel_u_plate_sections),
                    headwall_casting_sections = COALESCE($8, headwall_casting_sections),

                    bottom_slab_count = COALESCE($9, bottom_slab_count),
                    top_block_count = COALESCE($10, top_block_count),
                    corbel_plate_count = COALESCE($11, corbel_plate_count),
                    headwall_casting_count = COALESCE($12, headwall_casting_count),

                    burner_casting_nos = COALESCE($13, burner_casting_nos),
                    folding_damper_repair_nos = COALESCE($14, folding_damper_repair_nos),
                    peep_hole_cover_replacement = COALESCE($15, peep_hole_cover_replacement),
                    top_maintenance_cast_iron_ring = COALESCE($16, top_maintenance_cast_iron_ring),
                    updated_at = NOW()
                WHERE date = $17 AND shift = $18
                RETURNING *;
            """

            updated = await conn.fetchrow(
                query,
                section_maintenance_text,
                er_cleaning_text,

                count_sec_maintenance,
                count_er_cleaning,

                bottom_slab_text,
                top_block_text,
                corbel_text,
                headwall_text,

                bottom_slab_count,
                top_block_count,
                corbel_plate_count,
                headwall_casting_count,

                data.burner_casting_nos,
                data.folding_damper_repair_nos,
                data.peephole_cover_replacement,
                top_maintenance_cast_iron_ring_text,
                data.date,
                data.shift
            )

            return {
                "message": "DPR report updated successfully",
                "data": dict(updated)
            }
