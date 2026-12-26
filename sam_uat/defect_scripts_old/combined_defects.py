# import cv2
# import numpy as np
# from ultralytics import YOLO
# import logging




# # defect_scripts/combined_defects.py — safe version
# def process_frame(frame, model_path, model):
#     results = model(frame, conf=0.25, verbose=False)[0]
#     detections = []
#     annotated = frame.copy()

#     # Class names for combined defects
#     class_names = ["Steplike_Opening", "Degassing_Gap", "Crack_in_brick"]

#     # Always use boxes (safe for detect + seg models)
#     if results.boxes:
#         for box, conf, cls in zip(results.boxes.xyxy, results.boxes.conf, results.boxes.cls):
#             x1, y1, x2, y2 = map(int, box)
#             class_idx = int(cls)
#             defect_name = class_names[class_idx] if class_idx < len(class_names) else f"class_{class_idx}"
#             detections.append({
#                 "defect": defect_name,
#                 "type": "bbox",
#                 "confidence": float(conf),
#                 "bbox": [x1, y1, x2, y2]
#             })
#             cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
#             label = f"{defect_name} {conf:.2f}"
#             cv2.putText(annotated, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

#     # Optional: add masks only if they exist
#     if results.masks is not None and len(results.masks) > 0:
#         try:
#             annotated = results.plot(mask=True, boxes=False)
#         except Exception as e:
#             print(f"Mask plot failed: {e} — falling back to boxes only")

#     return annotated if detections else frame, detections




## 20 feb



# defect_scripts/combined_defects.py
import cv2
import numpy as np

CLASS_NAMES = ["Steplike_Opening", "Degassing_Gap", "Crack_in_brick"]

def process_frame(frame, model_path, model):
    if model is None:
        return frame, []
    try:
        results = model(frame, conf=0.25, verbose=False)[0]
        detections = []
        annotated = frame.copy()

        if results.boxes:
            for box, conf, cls in zip(results.boxes.xyxy, results.boxes.conf, results.boxes.cls):
                x1, y1, x2, y2 = map(int, box)
                class_idx = int(cls)
                defect_name = CLASS_NAMES[class_idx] if class_idx < len(CLASS_NAMES) else f"class_{class_idx}"
                detections.append({
                    "defect": defect_name,
                    "confidence": float(conf),
                    "bbox": [x1, y1, x2, y2],
                    "model": "combined_fluewall"
                })
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated, f"{defect_name} {conf:.2f}", (x1, y1-10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        if results.masks is not None and len(results.masks) > 0:
            try:
                annotated = results.plot(masks=True, boxes=False)
            except Exception as e:
                print(f"Mask plot failed: {e} — using boxes only")

        return annotated if detections else frame, detections
    except Exception as e:
        print(f"combined_defects process_frame error: {e}")
        raise