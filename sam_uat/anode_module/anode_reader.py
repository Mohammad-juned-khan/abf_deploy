"""PaddleOCR reader for the stamped anode numbers. It reads them far better than EasyOCR, so both
flows try it first and fall back to the original EasyOCR code when it finds no valid number."""
import os
import re

import cv2

os.environ.setdefault("PADDLE_PDX_CACHE_HOME", "/app/models/ocr/paddle")
ANODE_NO = re.compile(r"\d{4}[AB]\d{4}")
MIN_SCORE = 0.8
_paddle = None


def load():
    global _paddle
    if _paddle is None:
        from paddleocr import PaddleOCR
        _paddle = PaddleOCR(lang="en", use_doc_orientation_classify=False, use_doc_unwarping=False,
                            use_textline_orientation=False, enable_mkldnn=False)
    return _paddle


def read(crop):
    """Return (number, score, flipped) or (None, 0.0, False). Numbers may be stamped upside down."""
    best = (None, 0.0, False)
    if crop is None or crop.size == 0:
        return best
    for flipped in (True, False):
        image = cv2.rotate(crop, cv2.ROTATE_180) if flipped else crop
        result = load().predict(image)[0]
        text = "".join(result["rec_texts"]).replace(" ", "").upper()
        scores = list(result["rec_scores"])
        score = float(min(scores)) if scores else 0.0
        if ANODE_NO.fullmatch(text) and score >= MIN_SCORE and score > best[1]:
            best = (text, score, flipped)
            if score > 0.95:
                break
    return best
