
# control_api.py — FINAL: FTA Logging (Production-Safe) + Rover Trigger Endpoint

import subprocess
import time
import logging
from logging.handlers import RotatingFileHandler
import os
from datetime import datetime
import uuid
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncpg
from typing import Optional
import pytz
import asyncio

app = FastAPI(title="SAM AI Detection Control")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state per source (FTA/regular detection)
source_processes = {}
source_running = {}

VALID_SOURCES = ['fta1', 'fta2', 'anode_packet', 'anode_ocr']

# Logging
log_dir = "./logs"
os.makedirs(log_dir, exist_ok=True)
logger = logging.getLogger("sam_control")
logger.setLevel(logging.INFO)

file_handler = RotatingFileHandler(f"{log_dir}/control.log", maxBytes=5*1024*1024, backupCount=10)
file_handler.setFormatter(logging.Formatter('%(asctime)s - %(levelname)s - %(message)s'))
logger.addHandler(file_handler)

console_handler = logging.StreamHandler()
console_handler.setFormatter(logging.Formatter('%(asctime)s - %(levelname)s - %(message)s'))
logger.addHandler(console_handler)

# PostgreSQL async pool config
PG_CONFIG = {
    "host": os.getenv("PG_HOST", "postgres"),
    "port": int(os.getenv("PG_PORT", 5432)),
    "user": os.getenv("PG_USER", "postgres"),
    "password": os.getenv("PG_PASSWORD"),
    "database": os.getenv("PG_DATABASE", "hindalco"),
    "min_size": 1,
    "max_size": 10,
}

IST = pytz.timezone('Asia/Kolkata')

pg_pool: Optional[asyncpg.Pool] = None

@app.on_event("startup")
async def startup_event():
    global pg_pool
    pg_pool = await asyncpg.create_pool(**PG_CONFIG)
    logger.info("PostgreSQL connection pool created")

@app.on_event("shutdown")
async def shutdown_event():
    global pg_pool
    if pg_pool:
        await pg_pool.close()
        logger.info("PostgreSQL connection pool closed")

def get_ist_now():
    return datetime.now(IST)

async def get_current_shift():
    if not pg_pool:
        logger.error("No DB pool available")
        return "UNKNOWN"

    try:
        async with pg_pool.acquire() as conn:
            current_time = await conn.fetchval(f"SELECT (NOW() AT TIME ZONE '{IST.zone}')::time")
            logger.info(f"Current IST time: {current_time}")

            shifts = await conn.fetch("""
                SELECT shift_name, start_time, end_time
                FROM shift_master
                ORDER BY id
            """)

            if not shifts:
                logger.warning("No shifts found")
                return "UNKNOWN"

            for shift in shifts:
                start = shift['start_time']
                end = shift['end_time']
                if start <= end:
                    if start <= current_time < end:
                        return shift['shift_name']
                else:
                    if current_time >= start or current_time < end:
                        return shift['shift_name']

            return "UNKNOWN"
    except Exception as e:
        logger.error(f"Failed to get current shift: {e}", exc_info=True)
        return "UNKNOWN"

async def log_fta_initiation(source: str, action: str = "start"):
    if source not in ['fta1', 'fta2']:
        return

    if not pg_pool:
        logger.error("No DB pool — cannot log FTA")
        return

    fta_type = "FTA-1" if source == "fta1" else "FTA-2"

    try:
        async with pg_pool.acquire() as conn:
            current_ist = await conn.fetchval(f"SELECT NOW() AT TIME ZONE '{IST.zone}'")

            if action == "start":
                shift_name = await get_current_shift()
                await conn.execute("""
                    INSERT INTO fta_initiations (id, shift_name, fta_type, initiated_at, closed_at)
                    VALUES ($1, $2, $3, $4, NULL)
                """, uuid.uuid4(), shift_name, fta_type, current_ist)
                logger.info(f"FTA start logged: {fta_type} - {shift_name}")

            elif action == "pause":
                updated = await conn.execute("""
                    WITH latest AS (
                        SELECT id FROM fta_initiations 
                        WHERE fta_type = $1 AND closed_at IS NULL 
                        ORDER BY initiated_at DESC LIMIT 1
                    )
                    UPDATE fta_initiations SET closed_at = $2
                    FROM latest WHERE fta_initiations.id = latest.id
                """, fta_type, current_ist)

                if updated == "UPDATE 1":
                    logger.info(f"FTA paused logged: {fta_type}")
                else:
                    logger.warning(f"No open FTA record to close for {fta_type}")
    except Exception as e:
        logger.error(f"Failed to log FTA {action}: {e}", exc_info=True)

# ==================== FTA DETECTION CONTROL ====================
@app.post("/start-detection")
async def start_detection(source: str):
    if source not in VALID_SOURCES:
        raise HTTPException(400, detail=f"Invalid source: {source}")

    if source_running.get(source, False):
        return {"status": "already_running", "source": source}

    logger.info(f"Starting detection for {source}")
    env = os.environ.copy()
    env['SOURCE'] = source
    process = subprocess.Popen(["python", "main.py"], env=env)
    source_processes[source] = process
    source_running[source] = True

    await log_fta_initiation(source, "start")
    return {"status": "started", "source": source, "pid": process.pid}

@app.post("/pause-detection")
async def pause_detection(source: str):
    if source not in VALID_SOURCES:
        raise HTTPException(400, detail=f"Invalid source: {source}")

    if not source_running.get(source, False):
        return {"status": "already_paused", "source": source}

    logger.info(f"Pausing detection for {source}")
    process = source_processes.get(source)
    if process:
        process.terminate()
        try:
            process.wait(timeout=30)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()

    source_running[source] = False
    source_processes.pop(source, None)

    await log_fta_initiation(source, "pause")
    return {"status": "paused", "source": source}

# ==================== ROVER PIPELINE TRIGGER ====================
rover_processes = {}  # (section_no, date) -> running rover process

@app.post("/trigger-rover-pipeline")
def trigger_rover_pipeline(section_no: Optional[int] = None, date: Optional[str] = None):
    """Check MinIO, then local storage, and start the inspection only if images exist."""
    logger.info(f"Rover pipeline triggered | section={section_no} date={date}")

    try:
        running = rover_processes.get((section_no, date))
        if running and running[0].poll() is None:
            return {"success": True, "source": running[1], "message": "Inspection already running"}

        from minio_loader import MinioLoader
        source = MinioLoader().find_source(section_no, date)
        if not source:
            logger.warning(f"No rover data for section={section_no} date={date}")
            return {"success": False, "source": None,
                    "message": "No data in MinIO or local storage"}

        env = os.environ.copy()
        env['MODE'] = 'rover'
        env['ROVER_SOURCE'] = source
        if section_no is not None:
            env['ROVER_SECTION'] = str(section_no)
        if date:
            env['ROVER_DATE'] = date
        process = subprocess.Popen(["python", "main.py"], env=env)
        rover_processes[(section_no, date)] = (process, source)
        logger.info(f"Launched main.py in rover mode (PID: {process.pid}, source: {source})")

        return {"success": True, "source": source, "message": f"Data available in {source}; inspection started"}
    except Exception as e:
        logger.error(f"Failed to launch rover pipeline: {e}", exc_info=True)
        raise HTTPException(500, detail=str(e))

# ==================== STATUS & HEALTH ====================
@app.get("/status")
async def status():
    return {
        "fta1_running": source_running.get('fta1', False),
        "fta2_running": source_running.get('fta2', False),
        "anode_packet_running": source_running.get('anode_packet', False),
        "anode_ocr_running": source_running.get('anode_ocr', False)
    }

@app.get("/health")
async def health():
    return {"healthy": True}

# Auto-restart monitor for FTA sources
def monitor():
    while True:
        for src in list(source_processes.keys()):
            p = source_processes.get(src)
            if source_running.get(src, False) and p.poll() is not None:
                logger.critical(f"main.py for {src} crashed (code {p.returncode}) — restarting")
                env = os.environ.copy()
                env['SOURCE'] = src
                new_p = subprocess.Popen(["python", "main.py"], env=env)
                source_processes[src] = new_p
        time.sleep(10)

import threading
threading.Thread(target=monitor, daemon=True).start()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=9000)