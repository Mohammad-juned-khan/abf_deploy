# defect_scripts/redeye.py
def process_frame(frame, model_path, model):
    results = model(frame, conf=0.4, verbose=False)[0]
    detections = []
    for box in results.boxes:
        x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
        detections.append({
            "defect": "RedEye",
            "type": "detection",
            "confidence": float(box.conf),
            "bbox": [x1, y1, x2, y2]
        })
    annotated = results.plot()
    return annotated, detections