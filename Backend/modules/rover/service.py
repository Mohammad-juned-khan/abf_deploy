

from zoneinfo import ZoneInfo
from fastapi import HTTPException
from core.database import *
from .models import *
from core.security import *

async def get_all_rover_inspections_service( current_user=Depends(require_permission("view_rover_data"))):
    conn = await get_db_connection()
    try:
        rows = await conn.fetch(
            """
            SELECT
                id,
                defect_id,
                section_id,
                pit_id,
                inspection_type,
                inspection_datetime,

                image_id,
                raw_image_path,
                processed_image_path,

                defect_category,
                defect_type,
                description,
                defect_severity,
                temperature_reading,

                maintenance_event_id,
                maintenance_mode,
                maintenance_date,

                post_maintenance_status,
                status,

                created_at,
                updated_at
            FROM public.rover_furnace_inspection

            ORDER BY defect_id ASC
            """
        )

        return {
            "count": len(rows),
            "data": [dict(row) for row in rows]
        }

    finally:
        await release_db_connection(conn)

async def rover_instant_maintenance_service(
    defect_id: str,
    payload
):
    conn = await get_db_connection()
    try:
        event = await conn.fetchrow(
            """
            INSERT INTO maintenance_events
                (type, is_active, activated_at, reason)
            VALUES
                ('instant', TRUE, CURRENT_TIMESTAMP, $1)
            RETURNING id
            """,
            payload.reason
        )

        result = await conn.execute(
            """
            UPDATE rover_furnace_inspection
            SET
                maintenance_event_id = $1,
                maintenance_mode = 'instant',
                inspection_type = 'Before_Maintenance',
                pre_maintenance_defect_ids = NULL,
                post_maintenance_status = NULL,
                maintenance_id = NULL,
                status = 'Under Maintenance',
                updated_at = CURRENT_TIMESTAMP
            WHERE defect_id = $2
              AND status IS DISTINCT FROM 'Resolved'
            """,
            event["id"],
            defect_id
        )

        if result == "UPDATE 0":
            raise HTTPException(404, "Rover defect not found or already resolved")

        return {
            "message": "Instant maintenance started",
            "inspection_type": "Before_Maintenance",
            "status": "Under Maintenance"
        }

    finally:
        await release_db_connection(conn)


async def rover_schedule_maintenance_service(
    defect_id: str,
    payload
):
    conn = await get_db_connection()
    try:
        event = await conn.fetchrow(
            """
            INSERT INTO maintenance_events
                (type, maintenance_date, is_active, reason)
            VALUES
                ('scheduled', $1, FALSE, $2)
            RETURNING id
            """,
            payload.maintenance_date,
            payload.reason
        )

        result = await conn.execute(
            """
            UPDATE rover_furnace_inspection
            SET
                maintenance_event_id = $1,
                maintenance_mode = 'scheduled',
                maintenance_date = $2,
                inspection_type = 'Before_Maintenance',
                pre_maintenance_defect_ids = NULL,
                post_maintenance_status = NULL,
                maintenance_id = NULL,
                status = 'Pending',
                updated_at = CURRENT_TIMESTAMP
            WHERE defect_id = $3
              AND status IS DISTINCT FROM 'Resolved'
            """,
            event["id"],
            payload.maintenance_date,
            defect_id
        )

        if result == "UPDATE 0":
            raise HTTPException(404, "Rover defect not found or already resolved")

        return {
            "message": "Maintenance scheduled successfully",
            "inspection_type": "Before_Maintenance",
            "status": "Pending"
        }

    finally:
        await release_db_connection(conn)


async def resolve_rover_service(defect_id: str, payload):
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow(
            """
            SELECT maintenance_event_id, status
            FROM rover_furnace_inspection
            WHERE defect_id = $1
            """,
            defect_id
        )

        if not row or not row["maintenance_event_id"]:
            raise HTTPException(404, "Maintenance not found")

        if row["status"] == "Resolved":
            raise HTTPException(400, "Defect already resolved")

        await conn.execute(
            """
            UPDATE maintenance_events
            SET is_active = FALSE,
                completed_at = CURRENT_TIMESTAMP
            WHERE id = $1
            """,
            row["maintenance_event_id"]
        )

        await conn.execute(
            """
            UPDATE rover_furnace_inspection
            SET
                status = 'Resolved',
                inspection_type = 'After_Maintenance',
                maintenance_id = $1,    
                post_maintenance_status = $1,
                resolved_date = CURRENT_DATE,
                updated_at = CURRENT_TIMESTAMP
            WHERE defect_id = $2
            """,
            payload.post_maintenance_status,
            defect_id
        )

        # ✅ ONLY notification
        await notify_maintenance_completed(
            conn=conn,
            defect_id=defect_id,
            source="ROVER"
        )

        return {"message": "ROVER defect resolved"}

    finally:
        await release_db_connection(conn)

async def get_all_rover_initiations_service( current_user=Depends(require_permission("view_rover_data"))):
    conn = await get_db_connection()
    try:
        rows = await conn.fetch(
            """
            SELECT
                id,
                operator_name,
                shift_name,
                section_no,
                initiated_at,
                closed_at,
                created_at,
                comment
            FROM rover_initiations
            ORDER BY initiated_at DESC
            """
        )

        return {
            "count": len(rows),
            "data": [
                {
                    "id": str(r["id"]),
                    "operator_name": r["operator_name"],
                    "shift_name": r["shift_name"],
                    "section_no": r["section_no"],
                    "initiated_at": r["initiated_at"].isoformat(),
                    "closed_at": r["closed_at"].isoformat() if r["closed_at"] else None,
                    "created_at": r["created_at"].isoformat(),
                    "comment": r["comment"]
                }
                for r in rows
            ]
        }

    finally:
        await release_db_connection(conn)

async def initiate_rover_service(
    payload,
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"]))
):
    conn = await get_db_connection()
    now = datetime.now(ZoneInfo("Asia/Kolkata"))

    try:
        # 1️⃣ Validate section
        section = await conn.fetchrow(
            "SELECT section_no FROM section_master WHERE section_no = $1",
            payload.section_no
        )
        if not section:
            raise HTTPException(400, "Invalid section number")

        # 2️⃣ Determine shift
        if payload.shift_name:
            shift = await conn.fetchrow(
                "SELECT shift_name FROM shift_master WHERE shift_name = $1",
                payload.shift_name
            )
            if not shift:
                raise HTTPException(400, "Invalid shift name")
            active_shift_name = payload.shift_name
        else:
            shifts = await conn.fetch("""
                SELECT shift_name, start_time, end_time
                FROM shift_master
                ORDER BY id;
            """)

            def is_active(now_time, start, end):
                if start < end:
                    return start <= now_time <= end
                return now_time >= start or now_time <= end

            active_shift_name = None
            for s in shifts:
                if is_active(now.time(), s["start_time"], s["end_time"]):
                    active_shift_name = s["shift_name"]
                    break

            if not active_shift_name:
                raise HTTPException(404, "No active shift found")

        # 3️⃣ Operator name
        operator_name = (
            payload.operator_name
            or f"{current_user.get('first_name','')} {current_user.get('last_name','')}".strip()
            or current_user["email_id"]
        )

        # 4️⃣ Insert rover initiation
        await conn.execute(
            """
            INSERT INTO rover_initiations (
                operator_name,
                shift_name,
                section_no,
                initiated_at,
                comment
            )
            VALUES ($1, $2, $3, $4, $5)
            """,
            operator_name,
            active_shift_name,
            payload.section_no,
            now,
            payload.comment
        )

        return {
            "success": True,
            "message": "Rover initiated successfully",
            "data": {
                "operator_name": operator_name,
                "shift_name": active_shift_name,
                "section_no": payload.section_no,
                "initiated_at": now.isoformat(),
                "comment": payload.comment
            }
        }

    finally:
        await release_db_connection(conn)

async def update_rover_initiation_service(
    initiation_id: str,
    data,
    current_user=Depends(require_permission("edit_manual_record"))
):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            # 1️⃣ Validate shift (if provided)
            if data.shift_name:
                shift = await conn.fetchrow(
                    "SELECT 1 FROM shift_master WHERE shift_name = $1",
                    data.shift_name
                )
                if not shift:
                    raise HTTPException(400, "Invalid shift name")

            # 2️⃣ Validate section (if provided)
            if data.section_no is not None:
                section = await conn.fetchrow(
                    "SELECT 1 FROM section_master WHERE section_no = $1",
                    data.section_no
                )
                if not section:
                    raise HTTPException(400, "Invalid section number")

            # 3️⃣ Update (NO touch to initiated_at / closed_at)
            query = """
                UPDATE rover_initiations
                SET
                    operator_name = COALESCE($1, operator_name),
                    shift_name = COALESCE($2, shift_name),
                    section_no = COALESCE($3, section_no),
                    comment = COALESCE($4, comment)
                WHERE id = $5
                RETURNING
                    id,
                    operator_name,
                    shift_name,
                    section_no,
                    initiated_at,
                    closed_at,
                    comment;
            """

            updated = await conn.fetchrow(
                query,
                data.operator_name,
                data.shift_name,
                data.section_no,
                data.comment,
                initiation_id
            )

            if not updated:
                raise HTTPException(status_code=404, detail="Rover initiation not found")

            return {
                "message": "Rover initiation updated successfully",
                "data": {
                    "id": str(updated["id"]),
                    "operator_name": updated["operator_name"],
                    "shift_name": updated["shift_name"],
                    "section_no": updated["section_no"],
                    "initiated_at": updated["initiated_at"].isoformat(),
                    "closed_at": updated["closed_at"].isoformat() if updated["closed_at"] else None,
                    "comment": updated["comment"]
                }
            }
        

async def close_rover_service(
    initiation_id: str,
    current_user=Depends(require_role(["Super Admin", "Admin", "View Access"]))
):
    conn = await get_db_connection()
    now = datetime.now(ZoneInfo("Asia/Kolkata"))

    try:
        row = await conn.fetchrow(
            "SELECT section_no, initiated_at FROM rover_initiations WHERE id = $1 AND closed_at IS NULL",
            initiation_id
        )
        if not row:
            raise HTTPException(404, "Active rover session not found")

        started = row["initiated_at"]
        if started.tzinfo:
            started = started.astimezone(ZoneInfo("Asia/Kolkata"))

        # The AI engine checks MinIO, then local storage, and starts the inspection if data exists
        import httpx
        SAM_AI_TRIGGER_URL = "http://192.168.2.240:9005/trigger-rover-pipeline"  # same VM

        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    SAM_AI_TRIGGER_URL,
                    params={"section_no": row["section_no"], "date": started.date().isoformat()},
                    timeout=60.0
                )
                resp.raise_for_status()
                result = resp.json()
        except Exception as e:
            print(f"Failed to trigger SAM rover pipeline: {e!r}")
            raise HTTPException(502, "AI engine did not respond; rover left open")

        if not result.get("success"):
            return {
                "success": False,
                "on_hold": True,
                "message": f"Section {row['section_no']} on hold: {result.get('message')}"
            }

        await conn.execute(
            "UPDATE rover_initiations SET closed_at = $1 WHERE id = $2 AND closed_at IS NULL",
            now,
            initiation_id
        )

        return {
            "success": True,
            "on_hold": False,
            "source": result.get("source"),
            "message": f"Section {row['section_no']}: {result.get('message')}",
            "closed_at": now.isoformat()
        }

    finally:
        await release_db_connection(conn)


async def get_rover_image_service(inspection_id: str):
    """Returns the inspection's image stored as bytes in rover_furnace_inspection.raw_image."""
    conn = await get_db_connection()
    try:
        image = await conn.fetchval(
            "SELECT raw_image FROM public.rover_furnace_inspection WHERE id::text = $1",
            inspection_id
        )
        if image is None:
            raise HTTPException(status_code=404, detail="Image not found")
        return image
    finally:
        await release_db_connection(conn)
