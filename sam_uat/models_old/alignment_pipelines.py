# alignment_pipelines.py — multi-step inference used by MultiModelEngine
#
# Each pipeline has:
#   run(frame)                 → detections in the same format as MultiModelEngine.infer_single:
#                                [{"defect": str, "confidence": float, "bbox": [x1, y1, x2, y2], ...}]
#   draw(annotated, detections) → draws its own overlay (instead of the engine's plain boxes)
#
#   headwall_alignment : headwall detector → crop ROI (with padding) → aligned/not_aligned block seg model
#                        (from the headwall_topview "Alignment Segmentation Inference" cell)
#   fluewall_bend      : fluewall + pit_lid seg masks → pits assigned to wall polygons → RANSAC line → deviation
#                        (from bend3.ipynb FlueWallAnalyzer)

import cv2
import numpy as np
from sklearn.linear_model import RANSACRegressor
from ultralytics import YOLO

GREEN = (0, 200, 0)
YELLOW = (0, 220, 255)
RED = (0, 0, 255)
BLUE = (255, 0, 0)
CYAN = (255, 255, 0)


def _draw_label(img, text, x, y, color):
    (tw, th), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
    y = max(th + 4, y)
    cv2.rectangle(img, (x, y - th - 4), (x + tw + 4, y), color, -1)
    cv2.putText(img, text, (x + 2, y - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)


class HeadwallAlignmentPipeline:
    """Stage 1: find each headwall. Stage 2: run the alignment seg model on the padded crop;
    it labels every block aligned / not_aligned."""

    def __init__(self, name, cfg, device):
        self.name = name
        self.device = device
        self.det_model = YOLO(cfg["det_path"])
        self.align_model = YOLO(cfg["path"])
        self.det_conf = cfg.get("det_conf", 0.4)
        self.conf = cfg.get("conf", 0.5)
        self.pad_ratio = cfg.get("pad_ratio", 0.15)
        self.min_bad_blocks = cfg.get("min_bad_blocks", 1)
        self.require_both = cfg.get("require_both_headwalls", True)
        self.gate_conf = min(cfg.get("gate_conf", 0.25), self.det_conf)   # lower conf, only for the presence gate
        self.top_zone = cfg.get("gate_top_zone", 0.35)        # top headwall centre must be above 35% of height
        self.bottom_zone = cfg.get("gate_bottom_zone", 0.65)  # bottom headwall centre must be below 65%
        self.model_paths = [cfg["det_path"], cfg["path"]]
        self.last_boxes = []   # raw headwall detector boxes of the last frame (used for the top+bottom gate)

    def both_headwalls_in_frame(self, frame_h):
        """True only when one headwall sits near the top (centre above top_zone of the height) AND
        another near the bottom (centre below bottom_zone), i.e. the fluewalls between them are
        fully visible. A single headwall across the middle of the frame no longer passes."""
        centers = [(b[1] + b[3]) / 2 for b in self.last_boxes]
        return (any(c < frame_h * self.top_zone for c in centers)
                and any(c > frame_h * self.bottom_zone for c in centers))

    def _crop_with_padding(self, frame, bbox):
        h, w = frame.shape[:2]
        x1, y1, x2, y2 = bbox
        pad_w = int((x2 - x1) * self.pad_ratio)
        pad_h = int((y2 - y1) * self.pad_ratio)
        x1p, y1p = max(0, x1 - pad_w), max(0, y1 - pad_h)
        x2p, y2p = min(w, x2 + pad_w), min(h, y2 + pad_h)
        return frame[y1p:y2p, x1p:x2p], (x1p, y1p)

    def run(self, frame):
        detections = []
        det = self.det_model.predict(source=frame, conf=self.gate_conf, device=self.device, verbose=False)[0]
        self.last_boxes = [b.xyxy[0].cpu().numpy().astype(int).tolist() for b in det.boxes]

        for box in det.boxes:
            if float(box.conf) < self.det_conf:
                continue
            bbox = box.xyxy[0].cpu().numpy().astype(int).tolist()
            roi, offset = self._crop_with_padding(frame, bbox)
            if roi.size == 0:
                continue

            result = self.align_model.predict(source=roi, conf=self.conf, device=self.device, verbose=False)[0]
            if result.boxes is None or len(result.boxes) == 0:
                continue

            classes = [self.align_model.names[int(c)] for c in result.boxes.cls.cpu().numpy()]
            confs = result.boxes.conf.cpu().numpy()
            bad = [float(c) for cls, c in zip(classes, confs) if cls == "not_aligned"]

            # Block outlines in frame coordinates (masks.xy is already in ROI pixel coords)
            ox, oy = offset
            if result.masks is not None:
                shapes = [(p + [ox, oy]).astype(np.int32) for p in result.masks.xy]
            else:
                shapes = [np.array([[x1 + ox, y1 + oy], [x2 + ox, y1 + oy], [x2 + ox, y2 + oy], [x1 + ox, y2 + oy]], np.int32)
                          for x1, y1, x2, y2 in result.boxes.xyxy.cpu().numpy().astype(int)]
            blocks = [(shp, cls, float(c)) for shp, cls, c in zip(shapes, classes, confs) if len(shp) >= 3]

            # Headwall is not_aligned once min_bad_blocks blocks are not_aligned
            status = "not_aligned" if len(bad) >= self.min_bad_blocks else "aligned"
            detections.append({
                "defect": f"{self.name}_{status}",
                "confidence": round(max(bad) if status == "not_aligned" else float(confs.max()), 3),
                "bbox": bbox,
                "detected": sorted(set(classes)),
                "blocks_not_aligned": f"{len(bad)}/{len(classes)}",
                "_overlay": (blocks, bbox),
            })

        return detections

    def draw(self, annotated, detections):
        """Each block filled green (aligned) / red (not_aligned); headwall box + one summary label."""
        overlay = annotated.copy()
        for d in detections:
            blocks, _ = d["_overlay"]
            for shp, cls, _c in blocks:
                cv2.fillPoly(overlay, [shp], RED if cls == "not_aligned" else GREEN)
        cv2.addWeighted(overlay, 0.35, annotated, 0.65, 0, dst=annotated)

        for d in detections:
            blocks, (x1, y1, x2, y2) = d["_overlay"]
            for shp, cls, c in blocks:
                bad = cls == "not_aligned"
                cv2.polylines(annotated, [shp], True, RED if bad else GREEN, 2 if bad else 1)
                if bad:   # label only the defective blocks, small font
                    bx, by = shp.min(axis=0)
                    _draw_label(annotated, f"not aligned {c:.2f}", int(bx), int(by), RED)
            color = RED if d["defect"].endswith("not_aligned") else GREEN
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)
            _draw_label(annotated, f"Headwall {'NOT ALIGNED' if color == RED else 'ALIGNED'} "
                                   f"(bad blocks {d['blocks_not_aligned']})", x1 + 4, y1 + 22, color)


class FluewallBendPipeline:
    """Segments fluewalls and pit lids, assigns pit centroids to wall polygons, fits a RANSAC
    reference line through each wall's pits and classifies the max perpendicular deviation:
    < straight_mm → aligned, < bent_mm → slight_bend, else not_aligned."""

    STATUS = {"aligned": ("Straight", GREEN), "slight_bend": ("Slight Bend", YELLOW), "not_aligned": ("Bent", RED)}

    def __init__(self, name, cfg, device):
        self.name = name
        self.device = device
        self.model = YOLO(cfg["path"])
        self.conf = cfg.get("conf", 0.15)
        self.iou = cfg.get("iou", 0.6)
        self.pixels_per_mm = cfg.get("pixels_per_mm", 6)   # mm = px * pixels_per_mm (as in bend3)
        self.straight_mm = cfg.get("straight_mm", 15.0)
        self.bent_mm = cfg.get("bent_mm", 30.0)
        self.pit_buffer_px = cfg.get("pit_buffer_px", 20)
        self.ransac_residual_px = cfg.get("ransac_residual_px", 10.0)
        self.min_pits = cfg.get("min_pits", 2)
        self.model_paths = [cfg["path"]]

    @staticmethod
    def _largest_contour(mask):
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            return None
        largest = max(contours, key=cv2.contourArea)
        return largest if len(largest) >= 3 else None

    @staticmethod
    def _centroid(mask):
        m = cv2.moments(mask)
        if m["m00"] == 0:
            return None
        return (int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"]))

    def _assign_pits_to_walls(self, wall_contours, pit_centers):
        """A pit belongs to the first wall whose polygon, grown by pit_buffer_px, contains it."""
        wall_pits = {i: [] for i in range(len(wall_contours))}
        for center in pit_centers:
            for idx, cnt in enumerate(wall_contours):
                if cv2.pointPolygonTest(cnt, (float(center[0]), float(center[1])), True) > -self.pit_buffer_px:
                    wall_pits[idx].append(center)
                    break
        return wall_pits

    def _fit_reference_line(self, pits):
        """RANSAC fit of x against y (pits run top→bottom along a wall); falls back to first→last pit."""
        Y = np.array([p[1] for p in pits]).reshape(-1, 1)
        X = np.array([p[0] for p in pits])
        try:
            ransac = RANSACRegressor(random_state=42, min_samples=2, residual_threshold=self.ransac_residual_px)
            ransac.fit(Y, X)
            y_min, y_max = Y.min(), Y.max()
            return (np.array([ransac.predict([[y_min]])[0], y_min], dtype=float),
                    np.array([ransac.predict([[y_max]])[0], y_max], dtype=float))
        except ValueError:
            return np.array(pits[0], dtype=float), np.array(pits[-1], dtype=float)

    def _bend_metrics(self, pit_centers):
        pits = sorted(pit_centers, key=lambda p: p[1])
        start, end = self._fit_reference_line(pits)
        line_vec = end - start
        line_len = np.linalg.norm(line_vec)
        if line_len == 0:
            return None
        unit = line_vec / line_len

        deviations = []
        for p in pits:
            v = np.array(p, dtype=float) - start
            deviations.append(np.linalg.norm(v - np.dot(v, unit) * unit))
        max_dev_mm = float(np.max(deviations)) * self.pixels_per_mm

        if max_dev_mm < self.straight_mm:
            status = "aligned"
        elif max_dev_mm < self.bent_mm:
            status = "slight_bend"
        else:
            status = "not_aligned"
        return {"pits": pits, "line": (start, end), "max_dev_mm": max_dev_mm,
                "avg_dev_mm": float(np.mean(deviations)) * self.pixels_per_mm, "status": status}

    def run(self, frame):
        result = self.model.predict(source=frame, conf=self.conf, iou=self.iou,
                                    device=self.device, verbose=False)[0]
        if result.masks is None or len(result.masks) == 0:
            return []

        # masks.xy = polygons already mapped back to frame pixels. (Resizing masks.data to the
        # frame size, as bend3 does, ignores YOLO's letterbox padding and shifts everything ~25px.)
        classes = result.boxes.cls.cpu().numpy().astype(int)
        confs = result.boxes.conf.cpu().numpy()

        walls, pit_centers = [], []   # walls: (contour, confidence)
        for poly, cls, conf in zip(result.masks.xy, classes, confs):
            if len(poly) < 3:
                continue
            cnt = poly.astype(np.int32).reshape(-1, 1, 2)
            if result.names.get(int(cls)) == "fluewall":
                walls.append((cnt, float(conf)))
            else:  # pit_lid
                m = cv2.moments(cnt)
                if m["m00"]:
                    pit_centers.append((int(m["m10"] / m["m00"]), int(m["m01"] / m["m00"])))

        walls.sort(key=lambda wc: cv2.boundingRect(wc[0])[0])   # number walls left → right

        if not walls or not pit_centers:
            return []

        detections = []
        wall_pits = self._assign_pits_to_walls([c for c, _ in walls], pit_centers)
        for idx, pits in wall_pits.items():
            if len(pits) < self.min_pits:
                continue
            metrics = self._bend_metrics(pits)
            if not metrics:
                continue
            cnt, conf = walls[idx]
            x, y, bw, bh = cv2.boundingRect(cnt)
            detections.append({
                "defect": f"{self.name}_{metrics['status']}",
                "confidence": round(conf, 3),
                "bbox": [x, y, x + bw, y + bh],
                "max_dev_mm": round(metrics["max_dev_mm"], 1),
                "num_pits": len(pits),
                "_overlay": (cnt, metrics),
            })

        return detections

    def draw(self, annotated, detections):
        for wall_no, d in enumerate(detections, 1):
            cnt, m = d["_overlay"]
            status_text, color = self.STATUS[m["status"]]
            cv2.drawContours(annotated, [cnt], -1, CYAN, 1)

            start, end = m["line"]
            cv2.line(annotated, tuple(int(v) for v in start), tuple(int(v) for v in end), GREEN, 2)
            path_color = RED if m["status"] == "not_aligned" else BLUE
            for a, b in zip(m["pits"], m["pits"][1:]):
                cv2.line(annotated, a, b, path_color, 2)
            for p in m["pits"]:
                cv2.circle(annotated, p, 4, GREEN, -1)
                cv2.circle(annotated, p, 4, (255, 255, 255), 1)

            cx = int(np.mean([p[0] for p in m["pits"]]))
            cy = int(np.mean([p[1] for p in m["pits"]]))
            _draw_label(annotated, f"W{wall_no} {status_text} {d['max_dev_mm']}mm", cx - 30, cy, color)


PIPELINES = {
    "headwall_alignment": HeadwallAlignmentPipeline,
    "fluewall_bend": FluewallBendPipeline,
}
