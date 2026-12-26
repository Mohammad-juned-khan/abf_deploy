import cv2
import numpy as np
from ultralytics import YOLO
import logging




# defect_scripts/Brick_defect.py — safe version
def process_frame(frame, model_path, model):
    results = model(frame, conf=0.25, verbose=False)[0]
    detections = []
    annotated = frame.copy()

    # Class names for Brick_defect
    class_names = ["brick_missing", "Crack_in_brick", "brick_damaged"]

    # Always use boxes (safe for detect + seg models)
    if results.boxes:
        for box, conf, cls in zip(results.boxes.xyxy, results.boxes.conf, results.boxes.cls):
            x1, y1, x2, y2 = map(int, box)
            class_idx = int(cls)
            defect_name = class_names[class_idx] if class_idx < len(class_names) else f"class_{class_idx}"
            detections.append({
                "defect": defect_name,
                "type": "bbox",
                "confidence": float(conf),
                "bbox": [x1, y1, x2, y2]
            })
            cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
            label = f"{defect_name} {conf:.2f}"
            cv2.putText(annotated, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

    # Optional: add masks only if they exist
    if results.masks is not None and len(results.masks) > 0:
        try:
            annotated = results.plot(mask=True, boxes=False)
        except Exception as e:
            print(f"Mask plot failed: {e} — falling back to boxes only")

    return annotated if detections else frame, detections
