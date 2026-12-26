# # Example: /home/hindalco/sam/defect_scripts/topblock_melt.py
# # def process_frame(frame, model_path, model):
# #     results = model(frame, conf=0.3, verbose=False)[0]
# #     detections = []
# #     annotated = frame.copy()
    
# #     for r in results:
# #         if r.masks is not None:
# #             for mask, box, conf in zip(r.masks.data.cpu().numpy(),
# #                                       r.boxes.xyxy.cpu().numpy(),
# #                                       r.boxes.conf.cpu().numpy()):
# #                 x1, y1, x2, y2 = map(int, box)
# #                 detections.append({
# #                     "defect": "Topblock_melt",
# #                     "type": "segmentation",
# #                     "confidence": float(conf),
# #                     "bbox": [x1, y1, x2, y2]
# #                 })
# #             annotated = r.plot(mask=True)
    
# #     return annotated if detections else frame, detections


# import cv2
# import numpy as np
# from ultralytics import YOLO
# import logging


# # defect_scripts/topblock_melt.py
# def process_frame(frame, model_path, model):
#     results = model(frame, conf=0.3, verbose=False)[0]
#     detections = []
#     annotated = frame.copy()

#     if results.boxes:
#         for box, conf in zip(results.boxes.xyxy, results.boxes.conf):
#             x1, y1, x2, y2 = map(int, box)
#             detections.append({
#                 "defect": "topblock_melt",  # model output class
#                 "confidence": float(conf),
#                 "bbox": [x1, y1, x2, y2],
#                 "model": "topblock_melt"    # ← ADD THIS LINE
#             })
#             cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
#             label = f"Topblock_melt {conf:.2f}"
#             cv2.putText(annotated, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

#     return annotated if detections else frame, detections




## 20 feb

# defect_scripts/topblock_melt.py
import cv2
import numpy as np

def process_frame(frame, model_path, model):
    results = model(frame, conf=0.3, verbose=False)[0]
    detections = []
    annotated = frame.copy()

    if results.boxes:
        for box, conf in zip(results.boxes.xyxy, results.boxes.conf):
            x1, y1, x2, y2 = map(int, box)
            detections.append({
                "defect": "topblock_melt",
                "confidence": float(conf),
                "bbox": [x1, y1, x2, y2],
                "model": "topblock_melt"
            })
            cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
            cv2.putText(annotated, f"Topblock_melt {conf:.2f}", (x1, y1-10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

    return annotated if detections else frame, detections