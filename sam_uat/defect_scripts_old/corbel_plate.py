# Example: vertical_crack.py
def process_frame(frame, model_path, model):
    results = model(frame, conf=0.3, verbose=False)[0]
    detections = []
    annotated = frame.copy()
    
    for r in results:
        if r.masks is not None:
            for mask, box, conf in zip(r.masks.data.cpu().numpy(),
                                      r.boxes.xyxy.cpu().numpy(),
                                      r.boxes.conf.cpu().numpy()):
                x1, y1, x2, y2 = map(int, box)
                detections.append({
                    "defect": "corbel_plate",
                    "type": "segmentation",
                    "confidence": float(conf),
                    "bbox": [x1, y1, x2, y2]
                })
            annotated = r.plot(mask=True)
    
    return annotated if detections else frame, detections