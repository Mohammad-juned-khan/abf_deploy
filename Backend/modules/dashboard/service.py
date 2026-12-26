"""
Dashboard Service Module
Handles business logic for dashboard operations
"""
from fastapi import HTTPException
from core.database import get_db_connection, release_db_connection
from datetime import datetime
from zoneinfo import ZoneInfo
from fastapi import  Depends
from core.security import *
from .models import *

async def get_dashboard_shift_service(
    
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"])),
):
    conn = await get_db_connection()
    now = datetime.now(ZoneInfo("Asia/Kolkata"))  # ✅ FIX

    try:
        rows = await conn.fetch("""
            SELECT shift_name, shift_type, start_time, end_time 
            FROM shift_master
            ORDER BY id;
        """)

        def is_active(now_time, start, end):
            if start < end:
                return start <= now_time <= end
            return now_time >= start or now_time <= end  # night shift

        active_shift = None

        for row in rows:
            if is_active(now.time(), row["start_time"], row["end_time"]):
                active_shift = row
                break

        if not active_shift:
            return DashboardShiftResponse(
                shift_type="No Active Shift",
                shift_timing="--:-- - --:--",
                today_date=now.strftime("%A, %d %B %Y"),
                current_time=now.strftime("%H:%M:%S"),
            )

        return DashboardShiftResponse(
            shift_type=active_shift["shift_type"],
            shift_timing=f"{active_shift['start_time'].strftime('%H:%M')} - {active_shift['end_time'].strftime('%H:%M')}",
            today_date=now.strftime("%A, %d %B %Y"),
            current_time=now.strftime("%H:%M:%S"),
        )

    finally:
        await release_db_connection(conn)

async def get_defect_types_service(
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"])),

):
    conn = await get_db_connection()
    try:
        result = await conn.fetch(
            """
            SELECT defect_type, COUNT(*) AS count
            FROM defect_detected
            WHERE defect_type IS NOT NULL
            GROUP BY defect_type
            ORDER BY count DESC;
            """
        )

        total_defects = sum(row["count"] for row in result)

        return DefectTypesResponse(
            total_defects=total_defects,
            defect_types=[
                {"defect_type": row["defect_type"], "count": row["count"]} for row in result
            ],
        )
    finally:
        await release_db_connection(conn)


async def get_detection_sources_service(
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"])),

):
    conn = await get_db_connection()
    try:
        result = await conn.fetch(
            """
            SELECT detection_source, COUNT(*) AS count
            FROM defect_detected
            WHERE detection_source IS NOT NULL
            GROUP BY detection_source
            ORDER BY count DESC;
            """
        )

        total_sources = len(result)

        return DetectionSourceResponse(
            total_sources=total_sources,
            detection_sources=[
                {"detection_source": row["detection_source"], "count": row["count"]}
                for row in result
            ],
        )
    finally:
        await release_db_connection(conn)

async def get_maintenance_status_service(
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"])),

):
    conn = await get_db_connection()
    try:
        result = await conn.fetch(
            """
            SELECT status, COUNT(*) AS count
            FROM defect_detected
            WHERE status IS NOT NULL
            GROUP BY status
            ORDER BY count DESC;
            """
        )

        total_status = len(result)

        return StatusResponse(
            total_status=total_status,
            maintenance_status=[
                {"status": row["status"], "count": row["count"]} for row in result
            ],
        )
    finally:
        await release_db_connection(conn)



async def get_location_types_service(
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"])),

):
    conn = await get_db_connection()
    try:
        result = await conn.fetch(
            """
            SELECT location_type, COUNT(*) AS count
            FROM defect_detected
            WHERE location_type IS NOT NULL
            GROUP BY location_type
            ORDER BY count DESC;
            """
        )

        total_locations = sum(row["count"] for row in result)

        return LocationTypesResponse(
            total_locations=total_locations,
            location_types=[
                {"location_type": row["location_type"], "count": row["count"]}
                for row in result
            ],
        )
    finally:
        await release_db_connection(conn)
