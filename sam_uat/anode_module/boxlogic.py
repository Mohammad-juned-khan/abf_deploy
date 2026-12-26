"""Packet tracking, as in defect_scripts/boxlogic.py: model.track() on the Packet class only."""
PACKET_CLASS_ID = 2


class PacketTracker:
    def __init__(self, model, conf=0.8, iou=0.5):
        self.model, self.conf, self.iou = model, conf, iou

    def update(self, frame):
        """Return [(track_id, (x1, y1, x2, y2)), ...] for packets in this frame."""
        boxes = self.model.track(source=frame, persist=True, conf=self.conf, iou=self.iou,
                                 classes=[PACKET_CLASS_ID], verbose=False)[0].boxes
        if boxes is None or boxes.id is None:
            return []
        return list(zip(boxes.id.int().tolist(), boxes.xyxy.int().tolist()))
