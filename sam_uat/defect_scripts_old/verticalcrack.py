# import cv2
# import numpy as np
# from ultralytics import YOLO
# import logging

# logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s', filename='detection.log')

# def process_frame(frame, model_path, model_instance):
#     """
#     Process a frame using YOLOv8 for person detection, drawing bounding boxes and returning detections.
    
#     Args:
#         frame: Input frame (numpy array)
#         model_path: Path to the YOLO model (for validation)
#         model_instance: Loaded YOLO model instance
    
#     Returns:
#         tuple: (processed_frame with bounding boxes, list of detections)
#     """
#     try:
#         if model_instance is None:
#             logging.error("Model instance is None")
#             return frame, []

#         # Run YOLOv8 inference
#         results = model_instance(frame, classes=[0])  # Class 0 is 'person' in COCO dataset
#         detections = []
#         processed_frame = frame.copy()

#         for result in results:
#             for box in result.boxes:
#                 x1, y1, x2, y2 = map(int, box.xyxy[0])
#                 confidence = float(box.conf[0])
#                 class_name = model_instance.names[int(box.cls[0])]
#                 if class_name.lower() == 'person':
#                     detections.append({
#                         'class': class_name,
#                         'confidence': confidence,
#                         'bbox': (x1, y1, x2, y2)
#                     })
#                     # Draw bounding box
#                     cv2.rectangle(processed_frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
#                     # Draw label with confidence
#                     label = f"{class_name}: {confidence:.2f}"
#                     cv2.putText(processed_frame, label, (x1, y1-10),
#                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

#         logging.debug(f"Processed frame with {len(detections)} person detections")
#         return processed_frame, detections

#     except Exception as e:
#         logging.error(f"Error in process_frame: {e}")
#         return frame, []




#20 feb

# defect_scripts/verticalcrack.py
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
                    "defect": "vertical_crack",
                    "confidence": float(conf),
                    "bbox": [x1, y1, x2, y2],
                    "model": "verticalcrack"
                })
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated, f"vertical_crack {conf:.2f}", (x1, y1-10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        if results.masks is not None and len(results.masks) > 0:
            try:
                annotated = results.plot(masks=True, boxes=False)
            except Exception as e:
                print(f"Mask plot failed: {e} — using boxes only")

        return annotated if detections else frame, detections
    except Exception as e:
        print(f"verticalcrack process_frame error: {e}")
        raise