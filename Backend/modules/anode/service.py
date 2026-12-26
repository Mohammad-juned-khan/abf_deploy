"""
Anode Service Module
Handles business logic for anode operations
"""
from fastapi import HTTPException, Response
import os
import requests
from core.database import *

from core.security import *
from fastapi import APIRouter, Depends
from fastapi import Query
from datetime import date
from .models import *


async def get_anode_image_service(
    sn,
    current_user=Depends(require_permission("view_anode_packets"))
):
    pool = await get_pool()

    async with pool.acquire() as conn:
        img_bytes = await conn.fetchval(
            """
            SELECT image
            FROM anode_ocr
            WHERE sn = $1
            """,
            sn
        )

    if not img_bytes:
        raise HTTPException(status_code=404, detail="Image not found")

    return Response(
        content=img_bytes,
        media_type="image/jpeg"  # change if PNG
    )



async def get_anode_details_service(
    start_date,
    end_date,
    current_user=Depends(require_permission("view_anode_packets"))
):
    pool = await get_pool()

    query = """
        SELECT sn, "timestamp", anode_ocr_number, confidence
        FROM anode_ocr
        WHERE
            ($1::date IS NULL OR "timestamp"::date >= $1)
        AND
            ($2::date IS NULL OR "timestamp"::date <= $2)
        ORDER BY "timestamp" DESC, sn DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, start_date, end_date)

    return [
        {
            "sn": r["sn"],
            "timestamp": str(r["timestamp"]),
            "anode_ocr_number": r["anode_ocr_number"] or "OCR_FAILED",
            "confidence": r["confidence"],
            "image_url": f"/api/anode/image/{r['sn']}"
        }
        for r in rows
    ]


async def get_anode_packet_image_service(
    sn,
    current_user=Depends(require_permission("view_anode_packets"))
):
    pool = await get_pool()

    async with pool.acquire() as conn:
        img_bytes = await conn.fetchval(
            """
            SELECT image
            FROM anode_packets_final
            WHERE sn = $1
            """,
            sn
        )

    if not img_bytes:
        raise HTTPException(status_code=404, detail="Image not found")

    return Response(
        content=img_bytes,
        media_type="image/jpeg"   # change to image/png if needed
    )


async def get_anode_packet_details_service(
    start_date,
    end_date,
    current_user=Depends(require_permission("view_anode_packets"))
):
    pool = await get_pool()

    query = """
        SELECT
            sn,
            packet_no,
            anode_ocr_number,
            "timestamp"
        FROM anode_packets_final
        WHERE
            ($1::date IS NULL OR "timestamp"::date >= $1)
        AND
            ($2::date IS NULL OR "timestamp"::date <= $2)
        ORDER BY "timestamp" DESC;
    """

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, start_date, end_date)

    return [
        {
            "sn": r["sn"],
            "packet_no": r["packet_no"],
            "timestamp": str(r["timestamp"]),
            "anode_ocr_number": r["anode_ocr_number"] or "OCR_FAILED",
            "image_url": f"/api/anode-packet/image/{r['sn']}"
        }
        for r in rows
    ]
async def update_anode_details_service(payload,current_user=Depends(require_permission("edit_anode_packet"))):
    pool = await get_pool()

    query = """
        UPDATE anode_ocr
        SET
            anode_ocr_number = COALESCE($2, anode_ocr_number)
        WHERE sn = $1
        RETURNING sn, anode_ocr_number, confidence, "timestamp";
    """

    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            query,
            payload.sn,
            payload.anode_ocr_number
        )

    if not row:
        raise HTTPException(status_code=404, detail="Anode OCR record not found")

    return {
        "message": "Anode OCR updated successfully",
        "data": dict(row)
    }

async def update_anode_packet_details_service(payload ,current_user=Depends(require_permission("edit_anode_packet"))):
    pool = await get_pool()

    query = """
        UPDATE anode_packets_final
        SET
            packet_no = COALESCE($2, packet_no),
            anode_ocr_number = COALESCE($3::jsonb, anode_ocr_number)
        WHERE sn = $1
        RETURNING sn, packet_no, anode_ocr_number, "timestamp";
    """

    # ✅ CRITICAL FIX
    anode_ocr_json = json.dumps(payload.anode_ocr_number)

    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            query,
            payload.sn,
            payload.packet_no,
            anode_ocr_json   # ✅ STRING, not list
        )

    if not row:
        raise HTTPException(status_code=404, detail="Anode packet record not found")

    return {
        "message": "Anode packet updated successfully",
        "data": dict(row)
    }


# ---------- Anode detection control (anode_module service) ----------
# Port 9006 is published on the docker bridge only, so this backend is the only way in from the network.
ANODE_CONTROL_BASE = os.getenv("ANODE_CONTROL_BASE", "http://172.17.0.1:9006")


def call_anode_engine(method: str, path: str, body: dict = None):
    try:
        response = requests.request(method, f"{ANODE_CONTROL_BASE}{path}", json=body, timeout=75)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        raise HTTPException(status_code=502, detail=f"Failed to communicate with anode engine: {e}")
