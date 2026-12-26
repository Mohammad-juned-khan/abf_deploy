
### 3rd april, trying to make whole engine read cam details using same frotnends's urls.




# main.py — ORCHESTRATOR (Stream + Rover) - Using SINGLE Frontend MediaMTX

import configparser
import sys
import time
import os
import signal
from multiprocessing import Process, Event, Manager, freeze_support
from datetime import datetime
import logging

from logger import get_logger
logger = get_logger("main", folder="logs", max_mb=100)

stop_event = Event()

def signal_handler(signum, frame):
    logger.info("SIGTERM received — initiating graceful shutdown")
    stop_event.set()

signal.signal(signal.SIGTERM, signal_handler)

# Rover logger
rover_log_dir = "rover_consumer"
os.makedirs(rover_log_dir, exist_ok=True)
today = datetime.now().strftime("%Y-%m-%d")

rover_logger = logging.getLogger("rover_detection")
rover_logger.setLevel(logging.INFO)
if not rover_logger.handlers:
    fh = logging.FileHandler(f"{rover_log_dir}/rover_detection_{today}.log")
    fh.setFormatter(logging.Formatter('%(asctime)s | %(levelname)s | %(message)s'))
    rover_logger.addHandler(fh)
    ch = logging.StreamHandler()
    ch.setFormatter(logging.Formatter('%(asctime)s | %(levelname)s | %(message)s'))
    rover_logger.addHandler(ch)

SOURCE_CAMERA_MAP = {
    'fta1': ['cam1', 'cam2', 'cam3'],
    'fta2': 'cam3',  # TESTING: FTA2 button → cam3 (was cam2)
    
}

def load_cameras(file_path="custom.config"):
    config = configparser.ConfigParser(interpolation=None)
    if not config.read(file_path):
        logger.error(f"Cannot read {file_path}")
        sys.exit(1)
    all_cameras = dict(config["cameras"])
    source = os.getenv('SOURCE')
    if source:
        keys = SOURCE_CAMERA_MAP.get(source.lower(), [])
        if isinstance(keys, str):
            keys = [keys]
        selected = {k: all_cameras[k] for k in keys if k in all_cameras}
        if selected:
            return selected
    return all_cameras

def load_model_config(file_path="models.config", area: str = None):
    config = configparser.ConfigParser(interpolation=None)
    if not config.read(file_path):
        logger.error(f"Cannot read {file_path}")
        sys.exit(1)

    if area:
        section = area.lower()
        if config.has_section(section) and config.getboolean(section, "enabled", fallback=False):
            json_path = config.get(section, "config")
            if os.path.exists(json_path):
                return {"ALL_CAMERAS": {"multi": {"enabled": True, "config": json_path}}}
        return None

    if config.has_section("multi") and config.getboolean("multi", "enabled", fallback=False):
        json_path = config.get("multi", "config")
        if os.path.exists(json_path):
            return {"ALL_CAMERAS": {"multi": {"enabled": True, "config": json_path}}}
    logger.error("Invalid models.config")
    sys.exit(1)

def streamer_worker(camera_names, rtsp_url, fps_dict, stop_event):
    from streamer import CameraStreamer
    CameraStreamer(camera_names, rtsp_url, fps_dict, stop_event).run()

def consumer_worker(camera_name, model_info, fps_dict, stop_event):
    from consumer import DetectionConsumer
    DetectionConsumer(camera_name, model_info, fps_dict, stop_event).run()

def rover_batch_worker(camera_name, model_info, fps_dict, stop_event):
    from minio_loader import MinioLoader
    from rover_parser import parse_inspection_filename
    from consumer import DetectionConsumer
    import cv2
    import numpy as np

    rover_logger.info("=== ROVER BATCH STARTED ===")

    loader = MinioLoader()
    section, date = os.getenv("ROVER_SECTION"), os.getenv("ROVER_DATE")
    source = os.getenv("ROVER_SOURCE") or loader.find_source(section, date)
    images = loader.load_all_images(section=section, date=date, source=source)
    distances = loader.tof1_distances([name for name, _ in images], source)

    processed = 0
    incomplete = []
    for obj_name, img_data in images:
        if stop_event.is_set():
            break

        filename = os.path.basename(obj_name)
        meta = parse_inspection_filename(obj_name)

        area = meta.get('area')
        if not area:
            continue

        rover_logger.info(f"Processing {filename} | area={area}")

        area_model_info = load_model_config(area=area)
        if not area_model_info:
            continue

        consumer = DetectionConsumer(camera_name, area_model_info, fps_dict, stop_event)

        img_data.seek(0)
        frame = cv2.imdecode(np.frombuffer(img_data.read(), np.uint8), cv2.IMREAD_COLOR)
        if frame is None:
            continue

        meta['distance_m'] = distances.get(obj_name)
        if meta['distance_m'] is None:
            rover_logger.warning(f"No tof1 reading for {filename}; defect area is only an estimate")

        consumer.process_frame(frame, img_name=obj_name, meta=meta)
        processed += 1
        if getattr(consumer, "failed_models", None):
            incomplete.append(filename)

    rover_logger.info(f"Rover batch finished — processed {processed} images")
    if incomplete:
        rover_logger.error(f"INSPECTION INCOMPLETE for {len(incomplete)} of {processed} images "
                           f"(a model failed; run this section again): {incomplete[:10]}")


def main():
    logger.info("=== AI DEFECT DETECTION ENGINE STARTING ===")

    mode = os.getenv('MODE', 'stream')

    cameras = load_cameras() if mode == 'stream' else {}
    model_config = load_model_config()

    local_stop_event = Event()
    manager = Manager()
    fps_dict = manager.dict({cam: 0.0 for cam in cameras})
    processes = []

    if mode == 'stream':
        url_to_cams = {}

        # === IMPORTANT CHANGE: Use Frontend MediaMTX ===
        for cam_name in cameras.keys():
            # Instead of using URL from custom.config, use Frontend MediaMTX
            rtsp_url = f"rtsp://mediamtx:8554/{cam_name}"
            url_to_cams.setdefault(rtsp_url, []).append(cam_name)

        for url, cam_list in url_to_cams.items():
            p = Process(target=streamer_worker, args=(cam_list, url, fps_dict, local_stop_event), daemon=True)
            p.start()
            processes.append(p)
            logger.info(f"Streamer → {cam_list} → {url}")

        multi_info = model_config.get("ALL_CAMERAS", {})
        for cam_name in cameras:
            # Per-camera model set if models.config has a [cam_name] section, else the shared [multi] set
            cam_info = load_model_config(area=cam_name) or multi_info
            p = Process(target=consumer_worker, args=(cam_name, cam_info, fps_dict, local_stop_event), daemon=True)
            p.start()
            processes.append(p)

    elif mode == 'rover':
        multi_info = model_config.get("ALL_CAMERAS", {})
        p = Process(target=rover_batch_worker, args=("rover", multi_info, fps_dict, local_stop_event), daemon=True)
        p.start()
        processes.append(p)
        logger.info("Rover Batch Worker Started")

    logger.info(f"ENGINE RUNNING | Mode: {mode} | Processes: {len(processes)}")

    try:
        while not stop_event.is_set():
            time.sleep(15)
            alive = sum(1 for p in processes if p.is_alive())
            logger.info(f"Health | Alive: {alive}/{len(processes)}")
            if mode == 'rover' and alive == 0:
                break
    except KeyboardInterrupt:
        logger.info("Shutdown requested")
    finally:
        local_stop_event.set()
        for p in processes:
            if p.is_alive():
                p.join(timeout=10)
                if p.is_alive():
                    p.terminate()
        logger.info("All processes stopped")


if __name__ == "__main__":
    freeze_support()
    main()