"""Anode detection control API (separate from the FTA/rover control_api.py)."""
import json
import os
import subprocess
import sys
import threading
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from common import BASE_DIR, LOG_DIR, load_config

app = FastAPI(title="Anode Detection Control")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

processes = {}
lock = threading.Lock()
os.makedirs(LOG_DIR, exist_ok=True)


class Zones(BaseModel):
    zones: List[str]


def zone_state(zone_id, zone):
    process = processes.get(zone_id)
    running = bool(process and process.poll() is None)
    info = {"state": "stopped", "message": ""}
    try:
        with open(f"{LOG_DIR}/{zone_id}.status.json") as f:
            info = json.load(f)
    except (OSError, ValueError):
        pass
    if not running and info["state"] != "error":
        info = {"state": "stopped", "message": ""}
    return {"id": zone_id, "label": zone["label"], "pipelines": zone["pipelines"],
            "configured": bool(zone["rtsp_url"]), "running": running, **info}


@app.get("/zones")
def zones():
    return {"zones": [zone_state(i, z) for i, z in load_config()["zones"].items()]}


@app.post("/start")
def start(body: Zones):
    config = load_config()["zones"]        # re-read, so URL edits need no restart
    results = {}
    with lock:
        for zone_id in body.zones:
            if zone_id not in config:
                results[zone_id] = {"ok": False, "message": "Unknown zone"}
            elif not config[zone_id]["rtsp_url"]:
                results[zone_id] = {"ok": False, "message": "No RTSP URL set in anode_config.json"}
            elif zone_id in processes and processes[zone_id].poll() is None:
                results[zone_id] = {"ok": True, "message": "Already running"}
            else:
                with open(f"{LOG_DIR}/{zone_id}.status.json", "w") as f:
                    json.dump({"state": "loading", "message": "Loading models"}, f)
                processes[zone_id] = subprocess.Popen([sys.executable, "worker.py", zone_id], cwd=BASE_DIR)
                results[zone_id] = {"ok": True, "message": "Started"}
    return {"results": results}


@app.post("/stop")
def stop(body: Zones):
    results = {}
    with lock:
        for zone_id in body.zones:
            process = processes.pop(zone_id, None)
            if process and process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=30)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
                results[zone_id] = {"ok": True, "message": "Stopped"}
            else:
                results[zone_id] = {"ok": True, "message": "Was not running"}
            if os.path.exists(f"{LOG_DIR}/{zone_id}.status.json"):
                os.remove(f"{LOG_DIR}/{zone_id}.status.json")
    return {"results": results}
