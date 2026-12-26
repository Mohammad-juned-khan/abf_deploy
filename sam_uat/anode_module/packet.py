"""Packet flow: track packet (boxlogic.py) -> wait until stable -> OCR its 7 anodes ->
anode_packet table -> final validation. OCR logic is taken from defect_scripts/packet.py."""
import json
import re
import time
from collections import defaultdict

import cv2
import numpy as np

import anode_reader
from boxlogic import PacketTracker
from common import get_connection, jpeg, now_ist
from final_validation import finalize_packet

CLS_FRONT_ANODE = 0
CLS_BACK_ANODE = 1
CLS_ANODE_NUMBER = 3
MAX_ATTEMPTS = 5


def enhance_for_ocr(img):

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    gray = cv2.resize(gray, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)

    clahe = cv2.createCLAHE(clipLimit=4.0, tileGridSize=(8,8))
    gray = clahe.apply(gray)

    blur = cv2.GaussianBlur(gray,(3,3),0)

    edges = cv2.Canny(blur,50,150)

    sharpen_kernel = np.array([
        [-1,-1,-1],
        [-1, 9,-1],
        [-1,-1,-1]
    ])

    sharp = cv2.filter2D(gray,-1,sharpen_kernel)

    thr1 = cv2.adaptiveThreshold(
        sharp,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31,
        5
    )

    thr2 = cv2.adaptiveThreshold(
        sharp,
        255,
        cv2.ADAPTIVE_THRESH_MEAN_C,
        cv2.THRESH_BINARY,
        31,
        5
    )

    return [gray, sharp, edges, thr1, thr2]


def clean_text(text):

    text = text.strip().replace(" ","")

    replace = {
        "O":"0",
        "D":"0",
        "Q":"0",
        "S":"5",
        "B":"8"
    }

    for k,v in replace.items():
        text = text.replace(k,v)

    text = ''.join([c for c in text if c.isdigit()])

    return text


def run_ocr(crop, reader):

    if crop is None or crop.size == 0:
        return "UNREAD"

    processed_imgs = enhance_for_ocr(crop)

    best_text = ""

    for img in processed_imgs:

        results = reader.readtext(img, detail=0)

        for r in results:

            txt = clean_text(r)

            if len(txt) >= 6:

                if len(txt) > len(best_text):
                    best_text = txt

    if best_text == "":
        return "UNREAD"

    return best_text

def format_anode_no(text):
    """clean_text() keeps digits only (B -> 8). Restore the series letter so packet readings
    match the single anode table, e.g. 535680246 -> 5356B0246."""
    if re.fullmatch(r"\d{4}[84]\d{4}", text):
        return text[:4] + {"8": "B", "4": "A"}[text[4]] + text[5:]
    return text


def inside(box, outer):
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    return outer[0] <= cx <= outer[2] and outer[1] <= cy <= outer[3]


def save_packet(anodes, frame):
    """Insert into anode_packet; packet_no is YY-DDD-NN (year, day of year, packet of the day)."""
    ts = now_ist()
    with get_connection() as conn, conn.cursor() as cur:
        cur.execute("LOCK TABLE anode_packet IN EXCLUSIVE MODE")
        cur.execute('SELECT COUNT(*) FROM anode_packet WHERE "timestamp"::date = %s', (ts.date(),))
        packet_no = f"{ts:%y-%j}-{cur.fetchone()[0] + 1:02d}"
        image = jpeg(frame)
        cur.execute("""INSERT INTO anode_packet (packet_no, anode_ocr_number, "timestamp", image)
                       VALUES (%s, %s, %s, %s)""", (packet_no, json.dumps(anodes), ts, image))
    conn.close()
    return packet_no, ts, image


class PacketProcessor:
    def __init__(self, track_model, detect_model, reader, cfg, validation_cfg, log):
        self.tracker = PacketTracker(track_model, cfg["track_conf"], cfg["track_iou"])
        self.model, self.reader, self.cfg, self.log = detect_model, reader, cfg, log
        self.window = validation_cfg["reference_window_min"]
        self.done = set()
        self.stability = defaultdict(int)
        self.attempts = defaultdict(int)
        self.last_center = {}
        self.partial = {}              # track id -> (readings, frame)
        self.missing = defaultdict(int)
        self.last_packet = ([], 0.0)

    def process(self, frame):
        tracked = self.tracker.update(frame)
        visible = {tid for tid, _ in tracked}
        for tid in list(self.partial):
            if tid in visible:
                self.missing[tid] = 0
                continue
            self.missing[tid] += 1
            if tid not in self.done and self.missing[tid] >= 3 * self.cfg["stability_frames"]:
                self.done.add(tid)
                self.save(*self.partial[tid])
        for tid, box in tracked:
            if tid in self.done:
                continue
            center = ((box[0] + box[2]) // 2, (box[1] + box[3]) // 2)
            if tid in self.last_center:
                dist = np.linalg.norm(np.array(center) - np.array(self.last_center[tid]))
                self.stability[tid] = self.stability[tid] + 1 if dist < self.cfg["movement_tolerance_px"] else 0
            else:
                self.stability[tid] = 1
            self.last_center[tid] = center
            if self.stability[tid] >= self.cfg["stability_frames"]:
                self.read_packet(frame, tid, box)

    def read_packet(self, frame, tid, box):
        expected = self.cfg["expected_anodes"]
        result = self.model.predict(frame, conf=self.cfg["detect_conf"], verbose=False)[0]
        anodes, numbers = [], []
        for b in result.boxes:
            c = int(b.cls)
            xy = b.xyxy[0].cpu().numpy().astype(int)
            if not inside(xy, box):
                continue
            if c in (CLS_FRONT_ANODE, CLS_BACK_ANODE):
                anodes.append({"cls": c, "cx": (xy[0] + xy[2]) // 2})
            elif c == CLS_ANODE_NUMBER:
                numbers.append(xy)
        anodes = sorted(anodes, key=lambda a: a["cx"])[:expected]

        if len(anodes) != expected:
            self.attempts[tid] += 1
            self.stability[tid] = 0          # try again on a later stable view
            if self.attempts[tid] >= MAX_ATTEMPTS:
                self.done.add(tid)
                self.log(f"PACKET track {tid}: saw {len(anodes)} of {expected} anodes, not saved")
            return

        readings = []
        for a in anodes:
            if a["cls"] == CLS_BACK_ANODE:
                readings.append("NA")
                continue
            best = "UNREAD"
            for n in numbers:
                if abs((n[0] + n[2]) // 2 - a["cx"]) < self.cfg["number_match_px"]:
                    crop = frame[max(0, n[1] - 8):n[3] + 8, max(0, n[0] - 8):n[2] + 8]
                    best = anode_reader.read(crop)[0] or format_anode_no(run_ocr(crop, self.reader))
                    break
            readings.append(best)

        # keep what earlier views of this packet could read, and retry while something is unread
        previous_readings = self.partial.get(tid, (readings, None))[0]
        readings = [old if new == "UNREAD" else new for old, new in zip(previous_readings, readings)]
        self.partial[tid] = (readings, frame.copy())
        self.attempts[tid] += 1
        if "UNREAD" in readings and self.attempts[tid] < MAX_ATTEMPTS:
            self.stability[tid] = 0
            return
        self.done.add(tid)
        self.save(readings, frame)

    def save(self, readings, frame):
        previous, when = self.last_packet
        same = sum(x == y and x not in ("NA", "UNREAD") for x, y in zip(previous, readings))
        if same >= 2 and time.time() - when < self.cfg["duplicate_sec"]:
            return                            # same packet under a new track id
        self.last_packet = (readings, time.time())

        packet_no, ts, image = save_packet(readings, frame)
        self.log(f"PACKET saved {packet_no}: {readings}")
        final = finalize_packet(packet_no, readings, ts, image, self.window)
        self.log(f"FINAL saved {packet_no}: {final}")
