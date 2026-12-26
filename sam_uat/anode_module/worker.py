"""One process per zone: reads the zone's stream and runs its pipelines.  python worker.py zone1"""
import json
import logging
import os
import signal
import sys
import threading
import time
from logging.handlers import RotatingFileHandler

os.environ.setdefault("OPENCV_FFMPEG_CAPTURE_OPTIONS", "rtsp_transport;tcp")

import cv2
import easyocr
from ultralytics import YOLO

import anode_reader
from common import BASE_DIR, LOG_DIR, load_config
from packet import PacketProcessor
from singleanodeocr import SingleAnodeProcessor

stop = threading.Event()
signal.signal(signal.SIGTERM, lambda *_: stop.set())


class Stream:
    """Live URLs: a thread keeps only the newest frame, so slow OCR never builds up lag.
    Video files (for testing): every frame is read in order."""

    def __init__(self, url, status):
        self.url, self.status = url, status
        self.live = "://" in url
        self.frame, self.lock = None, threading.Lock()
        if self.live:
            threading.Thread(target=self._grab, daemon=True).start()
        else:
            self.cap = cv2.VideoCapture(url)
            if not self.cap.isOpened():
                raise RuntimeError(f"Cannot open video {url}")

    def _grab(self):
        while not stop.is_set():
            cap = cv2.VideoCapture(self.url, cv2.CAP_FFMPEG)
            while cap.isOpened() and not stop.is_set():
                ok, frame = cap.read()
                if not ok:
                    break
                with self.lock:
                    self.frame = frame
            cap.release()
            if not stop.is_set():
                self.status("no_stream", "Cannot read the RTSP stream, retrying")
                stop.wait(5)

    def read(self):
        """Next frame, None if none is ready yet, False at the end of a video file."""
        if not self.live:
            ok, frame = self.cap.read()
            return frame if ok else False
        with self.lock:
            frame, self.frame = self.frame, None
        return frame


def main(zone_id):
    handler = RotatingFileHandler(f"{LOG_DIR}/{zone_id}.log", maxBytes=5 * 1024 * 1024, backupCount=3)
    logging.basicConfig(level=logging.INFO, handlers=[handler, logging.StreamHandler()],
                        format=f"%(asctime)s | {zone_id} | %(levelname)s | %(message)s")
    log = logging.getLogger("anode")

    def status(state, message=""):
        with open(f"{LOG_DIR}/{zone_id}.status.json", "w") as f:
            json.dump({"state": state, "message": message}, f)

    try:
        status("loading", "Loading models")
        config = load_config()
        zone = config["zones"][zone_id]
        weights = os.path.join(BASE_DIR, config["model"])
        reader = easyocr.Reader(["en"], gpu=True, verbose=False, download_enabled=False,
                                model_storage_directory="/app/models/ocr/easyocr")
        detector = YOLO(weights)
        anode_reader.load()
        processors = []
        if "single" in zone["pipelines"]:
            processors.append(SingleAnodeProcessor(detector, reader, config["single"], log.info))
        if "packet" in zone["pipelines"]:
            processors.append(PacketProcessor(YOLO(weights), detector, reader, config["packet"],
                                              config["validation"], log.info))

        stream = Stream(zone["rtsp_url"], status)
        status("connecting", "Waiting for first frame")
        running = False
        while not stop.is_set():
            frame = stream.read()
            if frame is False:
                break
            if frame is None:
                # still let a finished anode pass be saved while the stream is quiet
                for p in processors:
                    if isinstance(p, SingleAnodeProcessor) and time.time() - p.last_seen >= p.cfg["anode_gap_sec"]:
                        p.flush()
                running = False
                time.sleep(0.05)
                continue
            if zone.get("roi"):
                x, y, w, h = zone["roi"]
                frame = frame[y:y + h, x:x + w].copy()
            if not running:
                running = True
                status("running")
            for p in processors:
                try:
                    p.process(frame)
                except Exception as e:
                    log.exception("Processing failed")
                    status("error", str(e))
                    running = False

        for p in processors:
            if isinstance(p, SingleAnodeProcessor):
                p.flush()
        status("stopped")
    except Exception as e:
        log.exception("Worker failed")
        status("error", str(e))
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv[1])
