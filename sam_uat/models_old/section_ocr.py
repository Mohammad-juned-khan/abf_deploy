# section_ocr.py — reads the section number from the white labels on the right side of the frame
#
# Uses PaddleOCR and EasyOCR together (whichever is installed). The labels are small and rotated,
# so each label crop is upscaled and read at 0/90/180/270 degrees; digit readings from both engines
# are scored and the best one wins.
#
#   from models.section_ocr import SectionOCR
#   ocr = SectionOCR()
#   result = ocr.read(frame)   # {"section": "53", "all": {"53": 1.7, "54": 0.9}, "boxes": [...]}
#
# Standalone test:
#   python models/section_ocr.py image1.jpg [image2.jpg ...] [--save out_dir]

import os
import re
import sys

import cv2
import numpy as np

OCR_MODEL_DIR = os.getenv("OCR_MODEL_DIR", os.path.join(os.path.dirname(__file__), "ocr"))
MIN_DIGITS = int(os.getenv("OCR_MIN_DIGITS", 2))
DIGITS = re.compile(r"^[1-9]\d{%d,2}$" % (MIN_DIGITS - 1))   # no leading zero, >= MIN_DIGITS digits


class SectionOCR:
    def __init__(self, right_ratio=0.18, use_gpu=None, min_conf=0.5, logger=None):
        self.right_ratio = right_ratio          # only the right-most part of the frame holds the labels
        self.min_conf = min_conf
        self.log = logger.info if logger else print
        if use_gpu is None:
            try:
                import torch
                use_gpu = torch.cuda.is_available()
            except ImportError:
                use_gpu = False

        self.easy = None
        try:
            import easyocr
            os.makedirs(os.path.join(OCR_MODEL_DIR, "easyocr"), exist_ok=True)
            self.easy = easyocr.Reader(["en"], gpu=use_gpu, verbose=False,
                                       model_storage_directory=os.path.join(OCR_MODEL_DIR, "easyocr"))
        except Exception as e:
            self.log(f"[SectionOCR] EasyOCR unavailable: {e}")

        self.paddle = None
        self.paddle_v3 = False
        try:
            os.environ.setdefault("PADDLE_PDX_CACHE_HOME", os.path.join(OCR_MODEL_DIR, "paddle"))
            from paddleocr import PaddleOCR
            try:   # PaddleOCR 3.x
                self.paddle = PaddleOCR(lang="en", use_doc_orientation_classify=False,
                                        use_doc_unwarping=False, use_textline_orientation=False,
                                        enable_mkldnn=False)   # oneDNN crashes on CPU in paddle 3.x
                self.paddle_v3 = True
            except TypeError:   # PaddleOCR 2.x
                self.paddle = PaddleOCR(lang="en", use_angle_cls=False, show_log=False, use_gpu=use_gpu)
        except Exception as e:
            self.log(f"[SectionOCR] PaddleOCR unavailable: {e}")

        if not self.easy and not self.paddle:
            self.log("[SectionOCR] no OCR engine available — section numbers will be None")

    # ---------- label localisation ----------
    def _label_crops(self, frame):
        """White rectangular stickers in the right strip → list of (crop, (x1, y1, x2, y2)) in frame coords."""
        h, w = frame.shape[:2]
        x0 = int(w * (1 - self.right_ratio))
        strip = frame[:, x0:]
        hsv = cv2.cvtColor(strip, cv2.COLOR_BGR2HSV)
        white = cv2.inRange(hsv, (0, 0, 130), (180, 110, 255))   # white / slightly yellow stickers
        white = cv2.morphologyEx(white, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        contours, _ = cv2.findContours(white, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        min_area, max_area = (h * w) * 0.0003, (h * w) * 0.02
        crops = []
        for c in contours:
            area = cv2.contourArea(c)
            if not (min_area <= area <= max_area):
                continue
            x, y, bw, bh = cv2.boundingRect(c)
            if max(bw, bh) / max(1, min(bw, bh)) > 3:      # labels are roughly square
                continue
            pad = int(0.15 * max(bw, bh))
            x1, y1 = max(0, x0 + x - pad), max(0, y - pad)
            x2, y2 = min(w, x0 + x + bw + pad), min(h, y + bh + pad)
            crops.append((frame[y1:y2, x1:x2], (x1, y1, x2, y2)))

        if not crops:   # fall back to the whole strip
            crops.append((strip, (x0, 0, w, h)))
        return crops

    # ---------- engines ----------
    def _easy_read(self, img):
        if not self.easy:
            return []
        out = self.easy.readtext(img, allowlist="0123456789", detail=1)
        return [(t, float(c)) for _, t, c in out]

    def _paddle_read(self, img):
        if not self.paddle:
            return []
        if self.paddle_v3:
            res = self.paddle.predict(img)
            out = []
            for r in res or []:
                out += list(zip(r.get("rec_texts", []), map(float, r.get("rec_scores", []))))
            return out
        res = self.paddle.ocr(img, cls=False)
        return [(line[1][0], float(line[1][1])) for page in (res or []) if page for line in page]

    @staticmethod
    def _prep(crop):
        scale = max(1.0, 160.0 / max(1, min(crop.shape[:2])))   # upscale small labels
        crop = cv2.resize(crop, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        return cv2.copyMakeBorder(crop, 20, 20, 20, 20, cv2.BORDER_CONSTANT, value=(255, 255, 255))

    def read(self, frame):
        """Per label: every digit reading from both engines and all rotations is summed per text,
        weighted by length (so '53' beats a stray '8' or '3'). Section = best-scoring label text."""
        scores, boxes = {}, []
        for crop, box in self._label_crops(frame):
            if crop.size == 0:
                continue
            img = self._prep(crop)
            cand = {}
            for rot in (None, cv2.ROTATE_90_CLOCKWISE, cv2.ROTATE_90_COUNTERCLOCKWISE, cv2.ROTATE_180):
                im = img if rot is None else cv2.rotate(img, rot)
                for engine, reader in (("paddle", self._paddle_read), ("easy", self._easy_read)):
                    try:
                        for text, conf in reader(im):
                            text = text.strip().replace(" ", "")
                            if DIGITS.match(text) and conf >= self.min_conf:
                                cand[text] = cand.get(text, 0.0) + conf * len(text)
                    except Exception as e:
                        self.log(f"[SectionOCR] {engine} failed: {e}")
            if cand:
                text = max(cand, key=cand.get)
                scores[text] = scores.get(text, 0.0) + cand[text]
                boxes.append({"text": text, "score": round(cand[text], 2), "box": box})

        section = max(scores, key=scores.get) if scores else None
        return {"section": section, "all": {k: round(v, 2) for k, v in scores.items()}, "boxes": boxes}

    @staticmethod
    def draw(img, result):
        for b in result["boxes"]:
            x1, y1, x2, y2 = b["box"]
            cv2.rectangle(img, (x1, y1), (x2, y2), (255, 0, 255), 2)
            cv2.putText(img, b["text"], (x1 - 45, y1 + 25), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 0, 255), 2)
        text = f"Section: {result['section'] or 'unknown'}"
        cv2.rectangle(img, (img.shape[1] - 260, 0), (img.shape[1], 40), (0, 0, 0), -1)
        cv2.putText(img, text, (img.shape[1] - 250, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255, 255, 255), 2)
        return img


if __name__ == "__main__":
    args = sys.argv[1:]
    out_dir = None
    if "--save" in args:
        i = args.index("--save")
        out_dir = args[i + 1]
        args = args[:i] + args[i + 2:]
        os.makedirs(out_dir, exist_ok=True)
    ocr = SectionOCR()
    for path in args:
        frame = cv2.imread(path)
        if frame is None:
            print(f"{path}: cannot read")
            continue
        res = ocr.read(frame)
        print(f"{path}: section={res['section']} all={res['all']} labels={[(b['text'], b['score']) for b in res['boxes']]}")
        if out_dir:
            cv2.imwrite(os.path.join(out_dir, os.path.basename(path)), SectionOCR.draw(frame.copy(), res))
