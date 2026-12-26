"""Single anode OCR: detect Front_Anode -> read Anode_Number -> multi-frame vote -> anode_ocr table.
OCR and voting logic is taken from defect_scripts/singleanodeocr.py."""
import re
import time
from collections import defaultdict
from typing import Optional

import cv2
import easyocr
import numpy as np

import anode_reader
from common import get_connection, jpeg, now_ist

CONFIDENCE_THRESH = 0.50
MIN_VALID_FRAMES = 3

ANODE_RE = re.compile(r'\d{4}[AB]\d{4}', re.IGNORECASE)


def validate_anode(text: str) -> bool:
    return bool(ANODE_RE.match(text)) if text else False


def correct_text(text: str) -> str:
    """Fix common OCR misreads at the letter position (index 4)."""
    if not text or len(text) != 9:
        return text
    fixes = {'8': 'B', '4': 'A', '0': 'O', '1': 'I', '5': 'S'}
    if text[4] in fixes:
        text = text[:4] + fixes[text[4]] + text[5:]
    return text


def preprocess_variants(img_bgr: np.ndarray) -> list:
    """
    Return multiple (name, grayscale_image) preprocessing variants.
    Exactly mirrors your working image script.
    """
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY) \
           if len(img_bgr.shape) == 3 else img_bgr.copy()

    clahe   = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(gray)
    enhanced = cv2.GaussianBlur(enhanced, (3, 3), 0)

    _, binary = cv2.threshold(enhanced, 0, 255,
                              cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    adaptive = cv2.adaptiveThreshold(
        enhanced, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
    )

    return [
        ('clahe',          enhanced),
        ('clahe_binary',   binary),
        ('clahe_adaptive', adaptive),
    ]


def ocr_single(img_bgr: np.ndarray, reader: easyocr.Reader) -> tuple[Optional[str], float]:
    """
    Run EasyOCR over all preprocessing variants, return best (text, conf).
    """
    all_results = []

    for name, proc in preprocess_variants(img_bgr):
        try:
            hits = reader.readtext(
                proc,
                allowlist='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
                paragraph=False,
                batch_size=1,
                contrast_ths=0.1,
                adjust_contrast=0.5,
                text_threshold=0.6,
                low_text=0.3
            )
            if hits:
                text    = ''.join(h[1] for h in hits).replace(' ', '').upper()
                avg_c   = sum(h[2] for h in hits) / len(hits)
                all_results.append({'text': text, 'confidence': avg_c, 'method': name})
        except Exception:
            continue

    if not all_results:
        return None, 0.0

    best = max(all_results, key=lambda x: x['confidence'])
    return best['text'], best['confidence']


def ocr_with_flip(img_bgr: np.ndarray, reader: easyocr.Reader
                  ) -> tuple[Optional[str], float, bool]:
    """
    Try OCR in normal + 180° orientation.
    Applies text correction and validation.
    Returns (anode_string | None, confidence, was_flipped).
    """
    results = []

    for flipped in (False, True):
        img  = cv2.rotate(img_bgr, cv2.ROTATE_180) if flipped else img_bgr.copy()
        text, conf = ocr_single(img, reader)
        if text:
            text = correct_text(text)
        valid = validate_anode(text) if text else False
        results.append((text, conf, flipped, valid))

    # Prefer a valid hit; if both valid → higher confidence wins
    valid_hits = [(t, c, f, v) for t, c, f, v in results if v]
    if valid_hits:
        best = max(valid_hits, key=lambda x: x[1])
        return best[0], best[1], best[2]

    # No valid hit → return highest-confidence attempt anyway
    best = max(results, key=lambda x: x[1])
    return best[0], best[1], best[2]


# ══════════════════════════════════════════
#  MULTI-FRAME VOTING
# ══════════════════════════════════════════
def vote_on_frames(candidates: list) -> Optional[dict]:
    valid = [c for c in candidates
             if c['anode'] and validate_anode(c['anode'])
             and c['confidence'] >= CONFIDENCE_THRESH]

    if len(valid) < MIN_VALID_FRAMES:
        print(f"  ✗ Only {len(valid)} valid frames (need {MIN_VALID_FRAMES})")
        return None

    vote_map = defaultdict(list)
    for v in valid:
        vote_map[v['anode']].append(v['confidence'])

    winner     = max(vote_map, key=lambda a: (len(vote_map[a]), np.mean(vote_map[a])))
    avg_conf   = float(np.mean(vote_map[winner]))
    vote_count = len(vote_map[winner])
    wf         = next(c for c in valid if c['anode'] == winner)

    print(f"  🗳  VOTE: '{winner}'  votes={vote_count}/{len(valid)}  "
          f"avg_conf={avg_conf:.2f}  flipped={wf['flipped']}")
    return {
        'anode':      winner,
        'confidence': avg_conf,
        'flipped':    wf['flipped'],
        'crop_bgr':   wf['crop_bgr'],
    }


def get_boxes_by_class(results, class_names: list) -> dict:
    """
    Extract bounding boxes grouped by class name.
    Returns: { 'Front_Anode': [box, ...], 'Anode_Number': [box, ...], ... }
    """
    grouped = defaultdict(list)
    model_names = results.names  # {0: 'Front_Anode', 1: 'Anode_Number', ...}

    for box in results.boxes:
        cls_id    = int(box.cls.item())
        cls_name  = model_names[cls_id]
        xyxy      = box.xyxy[0].cpu().numpy().astype(int)
        conf      = float(box.conf.item())
        grouped[cls_name].append({'box': xyxy, 'conf': conf})

    return grouped


def best_anode_number_crop(frame: np.ndarray,
                            anode_box: np.ndarray,
                            number_boxes: list,
                            padding: int = 10) -> np.ndarray:
    """
    Crop the anode number region.

    Priority:
      1. Use 'Anode_Number' detection box if available (most accurate)
      2. Fallback: use the horizontal centre-third strip of Front_Anode
         (where the number is typically stamped)
    """
    h, w = frame.shape[:2]

    if number_boxes:
        # Pick the Anode_Number box with highest confidence
        best = max(number_boxes, key=lambda x: x['conf'])
        x1, y1, x2, y2 = best['box']
    else:
        # Fallback: centre-third horizontal strip of the anode box
        ax1, ay1, ax2, ay2 = anode_box
        third_h = (ay2 - ay1) // 3
        x1, y1 = ax1, ay1 + third_h
        x2, y2 = ax2, ay2 - third_h

    # Add padding
    x1 = max(0, x1 - padding)
    y1 = max(0, y1 - padding)
    x2 = min(w,  x2 + padding)
    y2 = min(h,  y2 + padding)

    crop = frame[y1:y2, x1:x2]

    # Upscale if too small for OCR
    if crop.shape[0] < 100 or crop.shape[1] < 100:
        scale = max(2.0, 150 / min(crop.shape[:2]))
        crop  = cv2.resize(crop, None, fx=scale, fy=scale,
                           interpolation=cv2.INTER_CUBIC)

    return crop


def db_insert(anode: str, confidence: float, img_bgr: np.ndarray):
    with get_connection() as conn, conn.cursor() as cur:
        cur.execute("""INSERT INTO anode_ocr ("timestamp", anode_ocr_number, confidence, image)
                       VALUES (%s, %s, %s, %s)""", (now_ist(), anode, float(confidence), jpeg(img_bgr)))
    conn.close()


class SingleAnodeProcessor:
    def __init__(self, model, reader, cfg, log):
        global CONFIDENCE_THRESH, MIN_VALID_FRAMES
        CONFIDENCE_THRESH, MIN_VALID_FRAMES = cfg["ocr_confidence"], cfg["min_valid_frames"]
        self.model, self.reader, self.cfg, self.log = model, reader, cfg, log
        self.buffer = []
        self.last_seen = 0.0
        self.saved = {}          # anode number -> last save time (same anode still in view)
        self.last_save = 0.0

    def process(self, frame):
        result = self.model.predict(frame, conf=self.cfg["yolo_conf"], verbose=False)[0]
        boxes = get_boxes_by_class(result, [])
        front = boxes.get("Front_Anode", [])
        now = time.time()

        if front:
            self.last_seen = now
            anode_box = max(front, key=lambda x: x["conf"])["box"]
            crop = best_anode_number_crop(frame, anode_box, boxes.get("Anode_Number", []))
            anode, conf, flipped = anode_reader.read(crop)
            if not anode:
                anode, conf, flipped = ocr_with_flip(crop, self.reader)
            self.buffer.append({"anode": anode, "confidence": conf,
                                "flipped": flipped, "crop_bgr": crop.copy()})

        if self.buffer and (len(self.buffer) >= self.cfg["frame_buffer"]
                            or now - self.last_seen >= self.cfg["anode_gap_sec"]):
            self.flush()

    def flush(self):
        if not self.buffer:
            return
        buffer, self.buffer = self.buffer, []
        result = vote_on_frames(buffer)
        now = time.time()
        window = self.cfg["duplicate_sec"]
        if result:
            if now - self.saved.get(result["anode"], 0) < window:
                self.saved[result["anode"]] = now
                return
            db_insert(result["anode"], result["confidence"], result["crop_bgr"])
            self.saved[result["anode"]] = self.last_save = now
            self.log(f"SINGLE saved {result['anode']} conf={result['confidence']:.2f}")
        elif now - self.last_save >= window:
            best = max(buffer, key=lambda x: x["confidence"])
            db_insert("OCR_FAILED", 0.0, best["crop_bgr"])
            self.last_save = now
            self.log("SINGLE saved OCR_FAILED")
