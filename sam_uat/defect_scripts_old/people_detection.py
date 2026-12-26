

import cv2
import numpy as np
from ultralytics import YOLO
import logging

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s', filename='detection.log')

def process_frame(frame, model_path, model_instance):
    """
    Process a frame using YOLOv8 for person detection, drawing bounding boxes and returning detections.
    
    Args:
        frame: Input frame (numpy array)
        model_path: Path to the YOLO model (for validation)
        model_instance: Loaded YOLO model instance
    
    Returns:
        tuple: (processed_frame with bounding boxes, list of detections)
    """
    try:
        if model_instance is None:
            logging.error("Model instance is None")
            return frame, []

        # Run YOLOv8 inference
        results = model_instance(frame, classes=[0])  # Class 0 is 'person' in COCO dataset
        detections = []
        processed_frame = frame.copy()

        for result in results:
            for box in result.boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                confidence = float(box.conf[0])
                class_name = model_instance.names[int(box.cls[0])]
                if class_name.lower() == 'person':
                    detections.append({
                        'class': class_name,
                        'confidence': confidence,
                        'bbox': (x1, y1, x2, y2)
                    })
                    # Draw bounding box
                    cv2.rectangle(processed_frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                    # Draw label with confidence
                    label = f"{class_name}: {confidence:.2f}"
                    cv2.putText(processed_frame, label, (x1, y1-10),
                               cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

        logging.debug(f"Processed frame with {len(detections)} person detections")
        return processed_frame, detections

    except Exception as e:
        logging.error(f"Error in process_frame: {e}")
        return frame, []