import asyncio


from fastapi import HTTPException
from core.database import *
import requests
from .models import *
from typing import Literal
from fastapi import Query
from core.security import *
import configparser

# SAM Control Proxy URL — change if SAM is not on same machine
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_FILE = os.path.join(BASE_DIR, "custom.config")
SAM_CONTROL_BASE = "http://192.168.2.240:9005"   # or "http://localhost:9005" 
 
# Valid sources (update if you add more)
VALID_SOURCES = Literal["fta1", "fta2", "anode_packet", "anode_ocr"]


async def sam_start_detection_service(
    source: VALID_SOURCES 
):
    """
    Start AI detection for the selected source (FTA or Anode process).
    """
    try:
        # response = requests.post(f"{SAM_CONTROL_BASE}/start-detection?source={source}")
        response = requests.post(
    f"{SAM_CONTROL_BASE}/start-detection",
    params={"source": source}
)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to communicate with SAM AI Engine: {str(e)}"
        )
 

async def sam_pause_detection_service(
    source: VALID_SOURCES 
):
    """
    Pause AI detection for the selected source.
    """
    try:
        # response = requests.post(f"{SAM_CONTROL_BASE}/pause-detection?source={source}")
        response = requests.post(
    f"{SAM_CONTROL_BASE}/pause-detection",
    params={"source": source}
)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to communicate with SAM AI Engine: {str(e)}"
        )
 




async def fta_instant_maintenance_service(defect_id: str, payload):
    conn = await get_db_connection()
    try:
        event = await conn.fetchrow(
            """
            INSERT INTO maintenance_events (type, is_active, activated_at, reason)
            VALUES ('instant', TRUE, CURRENT_TIMESTAMP, $1)
            RETURNING id
            """,
            payload.reason
        )

        result = await conn.execute(
            """
            UPDATE fta_furnace_inspection
            SET
                maintenance_event_id = $1,
                maintenance_mode = 'instant',
                inspection_type = 'Before_Maintenance',
                status = 'Under Maintenance',
                updated_at = CURRENT_TIMESTAMP
            WHERE defect_id = $2
              AND status IS DISTINCT FROM 'Resolved'
            """,
            event["id"],
            defect_id
        )

        if result == "UPDATE 0":
            raise HTTPException(404, "FTA defect not found or already resolved")

        return {"message": "Instant maintenance started", "status": "Under Maintenance"}

    finally:
        await release_db_connection(conn)


async def get_future_maintenance_dates_service(section_no: int):
    conn = await get_db_connection()
    try:
        rows = await conn.fetch(
            """
            SELECT d
            FROM maintenance_schedule_tracker,
                 unnest(maintenance_dates) AS d
            WHERE section_no = $1
              AND d > CURRENT_DATE
            ORDER BY d
            LIMIT 5
            """,
            section_no
        )

        # no planned dates is fine — the UI calendar allows any future date
        future_dates = [r["d"] for r in rows]

        return {
            "section_no": section_no,
            "future_maintenance_dates": future_dates
        }

    finally:
        await release_db_connection(conn)




async def fta_schedule_maintenance_service(
    defect_id: str,
    payload
):
    conn = await get_db_connection()
    try:
        async with conn.transaction():

            row = await conn.fetchrow(
                """
                SELECT section_no, maintenance_event_id, maintenance_date
                FROM fta_furnace_inspection
                WHERE defect_id = $1
                  AND status IS DISTINCT FROM 'Resolved'
                FOR UPDATE
                """,
                defect_id
            )

            if not row:
                raise HTTPException(404, "FTA defect not found or resolved")

            section_no = row["section_no"]
            old_event_id = row["maintenance_event_id"]
            old_date = row["maintenance_date"]

            if old_date == payload.maintenance_date:
                raise HTTPException(400, "Already scheduled on this date")

            # any future date picked from the calendar is allowed
            valid_date = await conn.fetchval(
                "SELECT $1::date > CURRENT_DATE", payload.maintenance_date
            )

            if not valid_date:
                raise HTTPException(400, "Maintenance date must be in the future")

            if old_event_id:
                await conn.execute(
                    """
                    UPDATE maintenance_events
                    SET is_active = FALSE, updated_at = NOW()
                    WHERE id = $1
                    """,
                    old_event_id
                )

            new_event_id = await conn.fetchval(
                """
                INSERT INTO maintenance_events
                (type, maintenance_date, is_active, reason)
                VALUES ('scheduled', $1, TRUE, $2)
                RETURNING id
                """,
                payload.maintenance_date,
                payload.reason
            )

            await conn.execute(
                """
                UPDATE fta_furnace_inspection
                SET
                    maintenance_event_id = $1,
                    maintenance_mode = 'scheduled',
                    maintenance_date = $2,
                    inspection_type = 'Before_Maintenance',
                    status = 'Pending',
                    updated_at = NOW()
                WHERE defect_id = $3
                """,
                new_event_id,
                payload.maintenance_date,
                defect_id
            )

            future_rows = await conn.fetch(
                """
                SELECT d
                FROM maintenance_schedule_tracker,
                     unnest(maintenance_dates) AS d
                WHERE section_no = $1
                  AND d > $2
                ORDER BY d
                LIMIT 5
                """,
                section_no,
                payload.maintenance_date
            )

            return {
                "message": "Maintenance scheduled successfully",
                "defect_id": defect_id,
                "section_no": section_no,
                "scheduled_date": payload.maintenance_date,
                "previous_date": old_date,
                "next_maintenance_dates": [r["d"] for r in future_rows]
            }

    finally:
        await release_db_connection(conn)



async def get_all_fta_inspections_service(current_user=Depends(require_permission("view_fta_data"))):
    conn = await get_db_connection()
    try:
        rows = await conn.fetch(
            """
            SELECT
                id,
                defect_id,
                section_no,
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
            FROM public.fta_furnace_inspection
            ORDER BY inspection_datetime DESC NULLS LAST, defect_id ASC
            """
        )

        return {
            "count": len(rows),
            "data": [dict(row) for row in rows]
        }

    finally:
        await release_db_connection(conn)




async def _notify_completed_bg(defect_id: str):
    conn = await get_db_connection()
    try:
        await notify_maintenance_completed(conn=conn, defect_id=defect_id, source="FTA")
    except Exception as e:
        print(f"[resolve_fta] notification failed for {defect_id}: {e}")
    finally:
        await release_db_connection(conn)


async def resolve_fta_service(defect_id: str, payload):
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow(
            """
            SELECT maintenance_event_id, status
            FROM fta_furnace_inspection
            WHERE defect_id = $1
            """,
            defect_id
        )

        if not row:
            raise HTTPException(404, "Defect not found")

        if row["status"] == "Resolved":
            raise HTTPException(400, "Defect already resolved")

        # AI (SAM) defects can be resolved directly — they have no maintenance event yet
        if row["maintenance_event_id"]:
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
            UPDATE fta_furnace_inspection
            SET
                status = 'Resolved',
                inspection_type = 'After_Maintenance',
                post_maintenance_status = $1,
                resolved_date = CURRENT_DATE,
                updated_at = CURRENT_TIMESTAMP
            WHERE defect_id = $2
            """,
            payload.post_maintenance_status,
            defect_id
        )

        # ✅ notification in the background — SMTP takes several seconds, don't block the response
        asyncio.create_task(_notify_completed_bg(defect_id))

        return {"message": "FTA defect resolved"}

    finally:
        await release_db_connection(conn)



def load_camera_config():
    if not os.path.exists(CONFIG_FILE):
        raise FileNotFoundError(f"{CONFIG_FILE} not found")

    config = configparser.ConfigParser(allow_no_value=True)
    config.read(CONFIG_FILE)

    base_url = config.get("server", "stream_base_url")
    cameras = list(config["cameras"].keys())

    return base_url, cameras

async def get_camera_urls_service(
):
    """
    Get camera URLs from custom.config
    Permission: view_camera
    """
    base_url, cameras = load_camera_config()

    data = [
        {
            "camera_name": cam,
            "stream_url": f"{base_url}/{cam}/"
        }
        for cam in cameras
    ]

    return {
        "count": len(data),
        "cameras": data
    }


async def get_fta_image_service(detection_id: str):
    """Annotated SAM image stored as bytes in detections.image (used by SAM rows in fta_furnace_inspection)."""
    conn = await get_db_connection()
    try:
        image = await conn.fetchval(
            "SELECT image FROM public.detections WHERE detection_id = $1 AND image IS NOT NULL "
            "ORDER BY timestamp DESC LIMIT 1",
            detection_id
        )
        if image is None:
            raise HTTPException(status_code=404, detail="Image not found")
        return image
    finally:
        await release_db_connection(conn)
