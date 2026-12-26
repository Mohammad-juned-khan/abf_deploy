
# import cv2
# import numpy as np
# from ultralytics import YOLO
# import logging




# # defect_scripts/cokestick.py — safe version
# def process_frame(frame, model_path, model):
#     results = model(frame, conf=0.25, verbose=False)[0]
#     detections = []
#     annotated = frame.copy()

#     # Always use boxes (safe for detect + seg models)
#     if results.boxes:
#         for box, conf in zip(results.boxes.xyxy, results.boxes.conf):
#             x1, y1, x2, y2 = map(int, box)
#             detections.append({
#                 "defect": "cokeStick",
#                 "type": "bbox",
#                 "confidence": float(conf),
#                 "bbox": [x1, y1, x2, y2]
#             })
#             cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
#             label = f"cokeStick {conf:.2f}"
#             cv2.putText(annotated, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

#     # Optional: add masks only if they exist
#     if results.masks is not None and len(results.masks) > 0:
#         try:
#             annotated = results.plot(mask=True, boxes=False)
#         except Exception as e:
#             print(f"Mask plot failed: {e} — falling back to boxes only")

#     return annotated if detections else frame, detections




## 20 feb



# defect_scripts/cokestick.py
import cv2
import numpy as np

def process_frame(frame, model_path, model):
    if model is None:
        return frame, []
    try:
        results = model(frame, conf=0.25, verbose=False)[0]
        detections = []
        annotated = frame.copy()

        if results.boxes:
            for box, conf in zip(results.boxes.xyxy, results.boxes.conf):
                x1, y1, x2, y2 = map(int, box)
                detections.append({
                    "defect": "cokeStick",
                    "confidence": float(conf),
                    "bbox": [x1, y1, x2, y2],
                    "model": "cokestick"
                })
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated, f"cokeStick {conf:.2f}", (x1, y1-10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        if results.masks is not None and len(results.masks) > 0:
            try:
                annotated = results.plot(masks=True, boxes=False)
            except Exception as e:
                print(f"Mask plot failed: {e} — using boxes only")

        return annotated if detections else frame, detections
    except Exception as e:
        print(f"cokestick process_frame error: {e}")
        raise