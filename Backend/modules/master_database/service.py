from core.security import *
from core.database import *
from .service import *
from typing import Union
from fastapi.responses import  StreamingResponse
import io,csv
from fastapi import Query
from datetime import date

async def get_mpr_recent_reports_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range (rare for MPR but allowed)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE created_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]
    


    # # ✅ Month + Year (CORRECT)
    # elif month and year:
    #     where_clause = "WHERE month = $1"
    #     params = [f"{year}-{str(month).zfill(2)}"]

    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM created_at) = $1
            AND EXTRACT(YEAR FROM created_at) = $2
        """
        params = [month, year]



    query = f"""
        SELECT *
        FROM mpr_report
        {where_clause}
        ORDER BY month DESC
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_dpr_recent_reports_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()

    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
                SELECT 
                    id,
                    TO_CHAR(date, 'DD-MM-YYYY') AS date,
                    shift,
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
                    bottom_slab_count,
                    top_block_count,
                    corbel_plate_count,
                    headwall_casting_count,
                    top_maintenance_cast_iron_ring
                FROM dpr_report
                {where_clause}
                ORDER BY created_at DESC;
            """


    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]
async def get_fta_defect_by_month_service(
    month,
    year,
    start_date,
    end_date):

    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE created_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM created_at) = $1
              AND EXTRACT(YEAR FROM created_at) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            section_no,
            pit_id,
            defect_id,
            inspection_type,
            inspection_datetime,
            maintenance_mode,
            maintenance_date,
            defect_category,
            defect_type,
            defect_severity,
            status,
            resolved_date,
            TO_CHAR(created_at, 'DD-MM-YYYY') AS created_at
        FROM fta_furnace_inspection
        {where_clause}
        ORDER BY created_at DESC

    """
    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_rover_defect_by_month_service(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2000, le=2100),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,):
    pool = await get_pool()
    params = []
    where_clause = ""

     # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE created_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM created_at) = $1
              AND EXTRACT(YEAR FROM created_at) = $2
        """
        params = [month, year]
    query = f"""
        SELECT
            section_id,
            pit_id,
            defect_id,
            inspection_type,
            inspection_datetime,
            maintenance_mode,
            maintenance_date,
            defect_category,
            defect_type,
            defect_severity,
            status,
            resolved_date,
            TO_CHAR(created_at, 'DD-MM-YYYY') AS created_at
        FROM rover_furnace_inspection
        {where_clause}
        ORDER BY created_at DESC

    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_user_table_service(
    month,
    year,
    start_date,
    end_date):
    pool = await get_pool()
    params = []
    where_clause = ""

     # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE created_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM created_at) = $1
              AND EXTRACT(YEAR FROM created_at) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
        username,
        email_id,
        role_id,
        designation_id,
        first_name,
        last_name,
        phone_number,
        TO_CHAR(created_at, 'DD-MM-YYYY') AS created_at
    FROM user_details
    {where_clause}
    ORDER BY created_at DESC
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_bottom_slab_replacement_service(
    month ,
    year,
    start_date,
    end_date
):
    pool = await get_pool()

    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            section,
            pit_fluewall,
            comment,
            shift,
            created_at
        FROM bottom_slab_replacement
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]
async def get_burner_casting_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section_no,
            comment,
            created_at
        FROM burner_casting
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_cast_iron_ring_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section_no,
            fluewall_no,
            top_block_no,
            comment,
            created_at
        FROM cast_iron_ring_replacement
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_corbel_u_plate_casting_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section_no,
            side,
            comment,
            created_at
        FROM corbel_u_plate_casting
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_er_cleaning_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section,
            comment,
            created_at
        FROM er_cleaning
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_folding_damper_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section_no,
            comment,
            created_at
        FROM folding_damper_repair
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_headwall_casting_service(
    month,
    year,    
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            headwall_no,
            block_no,
            comment,
            created_at
        FROM headwall_casting
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_peep_hole_cover_service(
    month,
    year,    
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section_no,
            replacement_count,
            comment,
            created_at
        FROM peep_hole_cover_replacement
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]

async def get_section_maintenance_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date COLUMN)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date COLUMN)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = """
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section,
            comment,
            created_at
        FROM section_maintenance
        {where_clause}
        ORDER BY created_at DESC;
    """.format(where_clause=where_clause)

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_stand_sheet_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            tc_stand,
            burner_stand,
            tpr_stand,
            zbr_stand,
            comment,
            created_at
        FROM stand_sheet
        {where_clause}
        ORDER BY created_at DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_top_block_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (USING date)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter (USING date)
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM date) = $1
              AND EXTRACT(YEAR FROM date) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            TO_CHAR(date, 'DD-MM-YYYY') AS date,
            shift,
            section,
            fluewall_no,
            comment,
            created_at
        FROM top_block_replacement
        {where_clause}
        ORDER BY created_at DESC;
    """


    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_anode_details_service(
    month,
    year,
    start_date,
    end_date
):
    pool = await get_pool()
    params = []
    where_clause = ""

    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(
                status_code=400,
                detail="start_date cannot be greater than end_date"
            )

        where_clause = 'WHERE "timestamp"::date BETWEEN $1 AND $2'
        params = [start_date, end_date]

    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM timestamp) = $1
              AND EXTRACT(YEAR FROM timestamp) = $2
        """
        params = [month, year]
    query = f"""
        SELECT
            sn,
            TO_CHAR(timestamp, 'DD-MM-YYYY') AS timestamp,
            anode_ocr_number,
            confidence
        FROM anode_ocr
        {where_clause}
        ORDER BY "timestamp" DESC, sn DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [
        {
            "sn": r["sn"],
            "timestamp": str(r["timestamp"]),
            "anode_ocr_number": r["anode_ocr_number"] or "OCR_FAILED",
            "confidence": r["confidence"]
        }
        for r in rows
    ]


async def get_anode_packet_details_service(
    month,
    year,
    start_date,
    end_date
):
    pool = await get_pool()
    params = []
    where_clause = ""

    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # 🔥 Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(
                status_code=400,
                detail="start_date cannot be greater than end_date"
            )

        where_clause = 'WHERE "timestamp"::date BETWEEN $1 AND $2'
        params = [start_date, end_date]

    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM timestamp) = $1
              AND EXTRACT(YEAR FROM timestamp) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            sn,
            packet_no,
            anode_ocr_number,
            TO_CHAR(timestamp, 'DD-MM-YYYY') AS timestamp
        FROM anode_packets_final
        {where_clause}
        ORDER BY "timestamp" DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [
        {
            "sn": r["sn"],
            "packet_no": r["packet_no"],
            "timestamp": str(r["timestamp"]),
            "anode_ocr_number": r["anode_ocr_number"] or "OCR_FAILED"
        }
        for r in rows
    ]



async def get_fluewall_replacement_history_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()

    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE DATE(time_stamp) BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM time_stamp) = $1
              AND EXTRACT(YEAR FROM time_stamp) = $2
        """
        params = [month, year]

    query = f"""
        SELECT
            id,
            TO_CHAR(time_stamp, 'DD-MM-YYYY') AS date,
            fluewall_no,
            section_no,
            generation_no,
            TO_CHAR(previous_replacement_date, 'DD-MM-YYYY') AS previous_replacement_date,
            comment
        FROM fluewall_replacement_history
        {where_clause}
        ORDER BY time_stamp DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_fluewall_health_conditions_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter (using generated_at)
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE generated_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM generated_at) = $1
              AND EXTRACT(YEAR FROM generated_at) = $2
        """
        params = [month, year]


    query = f"""
        SELECT
            section,
            fw_no,
            pinching_1_5,
            pinching_2_5,
            pinching_3_5,
            pinching_4_5,
            crack_1_5,
            crack_2_5,
            crack_3_5,
            crack_4_5,
            fw_bend,
            brick_damage,
            tie_brick_missing,
            coke_area,
            TO_CHAR(generated_at, 'DD-MM-YYYY') AS generated_at

        FROM fluewall_health_conditions
        {where_clause}
        ORDER BY generated_at DESC
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_fluewall_health_datewise_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE report_date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM report_date) = $1
              AND EXTRACT(YEAR FROM report_date) = $2
        """
        params = [month, year]


    query = f"""
        SELECT
            section,
            fw_no,
            abnormality,
            report_date,
            value,
            TO_CHAR(generated_at, 'DD-MM-YYYY') AS generated_at
        FROM fluewall_health_datewise
        {where_clause}
        ORDER BY report_date DESC, section, fw_no
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]


async def get_fluewall_health_scores_service(
    month,
    year,
    start_date,
    end_date,
):
    pool = await get_pool()
    params = []
    where_clause = ""

    # ❌ Validation
    if (start_date and not end_date) or (end_date and not start_date):
        raise HTTPException(400, "Both start_date and end_date must be provided together")

    if start_date and end_date and (month or year):
        raise HTTPException(400, "Use either date range OR month/year, not both")

    # Month & Year must come together
    if (month and not year) or (year and not month):
        raise HTTPException(400, "Both month and year must be selected together")

    # ✅ Date range filter
    if start_date and end_date:
        if start_date > end_date:
            raise HTTPException(400, "start_date cannot be greater than end_date")

        where_clause = "WHERE generated_at::date BETWEEN $1 AND $2"
        params = [start_date, end_date]

    # ✅ Month + Year filter
    elif month and year:
        where_clause = """
            WHERE EXTRACT(MONTH FROM generated_at) = $1
              AND EXTRACT(YEAR FROM generated_at) = $2
        """
        params = [month, year]

    # ✅ Year only filter
    elif year:
        where_clause = "WHERE report_year = $1"
        params = [year]

    query = f"""
        SELECT
            section,
            fw_no,
            crack,
            pinching,
            fw_bend,
            brick,
            tie_brick,
            coke,
            total,
            TO_CHAR(generated_at, 'DD-MM-YYYY') AS generated_at

        FROM fluewall_health_scores
        {where_clause}
        ORDER BY generated_at DESC, section, fw_no
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return [dict(row) for row in rows]
