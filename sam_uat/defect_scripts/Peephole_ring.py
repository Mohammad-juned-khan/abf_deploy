# import cv2
# import numpy as np
# import logging


# def process_frame(frame, model_path, model):
# 	"""Run inference for peephole ring defects.

# 	Args:
# 		frame: BGR numpy image
# 		model_path: path to model file (string)
# 		model: loaded YOLO model instance

# 	Returns:
# 		(annotated_frame, detections_list)
# 	"""
# 	if model is None:
# 		logging.error("Peephole_ring: model instance is None")
# 		return frame, []

# 	try:
# 		# Run model (use a conservative confidence)
# 		results = model(frame, conf=0.4, verbose=False)[0]
# 		detections = []
# 		annotated = frame.copy()

# 		# Prefer boxes (works for detect and segmentation models)
# 		if results.boxes:
# 			# results.boxes.xyxy, results.boxes.conf, results.boxes.cls
# 			for box, conf, cls in zip(results.boxes.xyxy, results.boxes.conf, results.boxes.cls):
# 				x1, y1, x2, y2 = map(int, box)
# 				class_idx = int(cls) if cls is not None else None
# 				# Resolve class name if available
# 				try:
# 					class_name = model.names[class_idx] if (hasattr(model, 'names') and class_idx is not None) else f'class_{class_idx}'
# 				except Exception:
# 					class_name = f'class_{class_idx}'

# 				detections.append({
# 					"defect": "peephole_ring",
# 					"label": class_name,
# 					"type": "bbox",
# 					"confidence": float(conf),
# 					"bbox": [x1, y1, x2, y2]
# 				})

# 				# Draw box + label
# 				cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
# 				text = f"{class_name} {float(conf):.2f}"
# 				cv2.putText(annotated, text, (x1, max(y1-10, 10)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

# 		# If segmentation masks exist, prefer mask visualization
# 		if getattr(results, 'masks', None) is not None and len(results.masks.data) > 0:
# 			try:
# 				annotated = results.plot(mask=True, boxes=False)
# 			except Exception:
# 				# if plotting masks fails, keep the boxed annotation
# 				pass

# 		return (annotated if detections else frame), detections

# 	except Exception as e:
# 		logging.error(f"Peephole_ring process_frame error: {e}")
# 		return frame, []

## 20 feb





# defect_scripts/Peephole_ring.py
import cv2
import numpy as np
import logging

def process_frame(frame, model_path, model):
    if model is None:
        logging.error("Peephole_ring: model is None")
        return frame, []

    try:
        results = model(frame, conf=0.4, verbose=False)[0]
        detections = []
        annotated = frame.copy()

        if results.boxes:
            for box, conf, cls in zip(results.boxes.xyxy, results.boxes.conf, results.boxes.cls):
                x1, y1, x2, y2 = map(int, box)
                class_idx = int(cls)
                try:
                    class_name = model.names[class_idx] if hasattr(model, 'names') else f"class_{class_idx}"
                except Exception:
                    class_name = f"class_{class_idx}"

                detections.append({
                    "defect": "peephole_ring",
                    "label": class_name,
                    "confidence": float(conf),
                    "bbox": [x1, y1, x2, y2],
                    "model": "peephole_ring"
                })
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated, f"{class_name} {conf:.2f}", (x1, max(y1-10, 10)),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        # Overlay masks if available
        if getattr(results, 'masks', None) is not None and len(results.masks.data) > 0:
            try:
                annotated = results.plot(masks=True, boxes=False)
            except Exception as e:
                logging.warning(f"Mask plot failed: {e} — using boxes only")

        return annotated if detections else frame, detections

    except Exception as e:
        logging.error(f"Peephole_ring process_frame error: {e}")
        raise