


# # models/multi_model_engine.py
# import torch
# import cv2
# import os
# from ultralytics import YOLO
# from concurrent.futures import ThreadPoolExecutor
# from logger import get_logger

# class MultiModelEngine:
#     def __init__(self, model_configs):
#         self.logger = get_logger("MultiModel", folder="inference", max_mb=50)
#         self.models = {}
#         self.model_confs = {}   # ← ADD THIS
#         self.device = "cuda" if torch.cuda.is_available() else "cpu"
#         self.executor = ThreadPoolExecutor(max_workers=len(model_configs))

#         for name, cfg in model_configs.items():
#             path = cfg["path"]
#             conf = cfg.get("conf", 0.4)
#             self.model_confs[name] = conf   # ← STORE CONF HERE

#             model = YOLO(path)
#             model.to(self.device)
#             self.models[name] = model
#             self.logger.info(f"Loaded {name} → {path} | threshold: {conf}")
#         """
#         model_configs = {
#             "RedEye":         {"path": "models/redeye.pt",       "conf": 0.4},
#             "AnodePacket":    {"path": "models/anode.pt",  "conf": 0.5},
#             "CokeStick":      {"path": "models/coke.pt",    "conf": 0.35},
#             "CorbelPlate":    {"path": "models/corbel.pt", "conf": 0.4},
#             "TopblockMelt":   {"path": "models/topblock_melt.pt",     "conf": 0.45},
#             "People":         {"path": "models/yolov8n.pt",       "conf": 0.5}
#         }
#         """
#         # self.logger = get_logger("MultiModel", folder="inference", max_mb=50)
#         # self.models = {}
#         #self.device = "cuda" if torch.cuda.is_available() else "cpu"
#         # self.executor = ThreadPoolExecutor(max_workers=6)  # One thread per model

#         self.logger.info(f"Loading {len(model_configs)} models on {self.device}...")

#         for name, cfg in model_configs.items():
#             try:
#                 model = YOLO(cfg["path"])
#                 model.to(self.device)
#                 model.conf = cfg.get("conf", 0.4)
#                 self.models[name] = model
#                 self.logger.info(f"Loaded {name} → {cfg['path']}")
#             except Exception as e:
#                 self.logger.error(f"Failed to load {name}: {e}")


                
# #    def infer_single(self, model_name_model_tuple):
# #         name, model = model_name_model_tuple
# #         start_time = time.time()
        
# #         try:
# #             # Safety timeout — if model hangs > 8 seconds → skip
# #             import signal
# #             def timeout_handler(signum, frame):
# #                 raise TimeoutError("Model inference timeout")
            
# #             # Only works on Unix — for Windows we use try/except + time check
# #             if os.name != "nt":
# #                 signal.signal(signal.SIGALRM, timeout_handler)
# #                 signal.alarm(8)  # 8 second timeout

# #             conf_threshold = self.model_confs.get(name, 0.4)
            
# #             results = model.predict(
# #                 source=self.frame.copy(),  # ← NEVER modify original frame
# #                 conf=conf_threshold,
# #                 imgsz=640,
# #                 device=self.device,
# #                 verbose=False,
# #                 stream=False,
# #                 max_det=50
# #             )[0]

# #             if os.name != "nt":
# #                 signal.alarm(0)  # Cancel alarm

# #             detections = []
# #             for box in results.boxes:
# #                 conf = float(box.conf.cpu())
# #                 cls_id = int(box.cls.cpu())
# #                 class_name = results.names.get(cls_id, f"class{cls_id}")
# #                 defect_label = f"{name}_{class_name}" if class_name != name else name
                
# #                 bbox = box.xyxy[0].cpu().numpy().astype(int).tolist()
# #                 detections.append({
# #                     "defect": defect_label,
# #                     "confidence": round(conf, 3),
# #                     "bbox": bbox
# #                 })

# #             duration = time.time() - start_time
# #             self.logger.info(f"{name} → {len(detections)} det(s) | {duration:.2f}s")
# #             return name, detections

# #         except Exception as e:
# #             duration = time.time() - start_time
# #             self.logger.error(f"{name} CRASHED after {duration:.2f}s → {e}")
# #             return name, []  # ← CRITICAL: Always return → never crash thread pool


#     def infer_single(self, model_name_model_tuple):
#         name, model = model_name_model_tuple
#         try:
#             # Get per-model threshold from config
#             conf_threshold = self.model_confs.get(name, 0.4)

#             # CRITICAL: Use 'conf=' parameter, NOT model.conf
#             results = model.predict(
#                 source=self.frame,
#                 conf=conf_threshold,      # ← THIS IS THE CORRECT WAY
#                 imgsz=640,
#                 device=self.device,
#                 verbose=False,
#                 stream=False
#             )[0]

#             detections = []
#             for box in results.boxes:
#                 conf = float(box.conf.cpu())
#                 cls_id = int(box.cls.cpu())

#                 # Optional: Map class names if you have multiple classes
#                 class_name = results.names.get(cls_id, f"class{cls_id}")
#                 defect_label = f"{name}_{class_name}" if class_name != "0" and class_name != name else name

#                 bbox = box.xyxy[0].cpu().numpy().astype(int).tolist()

#                 detections.append({
#                     "defect": defect_label,
#                     "confidence": round(conf, 3),
#                     "bbox": bbox
#                 })

#             if detections:
#                 self.logger.info(f"{name} → {len(detections)} detection(s) @ conf≥{conf_threshold:.2f}")
#                 for d in detections:
#                     self.logger.info(f"   → {d['defect']:20} | {d['confidence']:.3f}")

#             return name, detections

#         except Exception as e:
#             self.logger.error(f"Inference failed for {name}: {e}")
#             return name, []

#     def run_inference(self, frame):
#         self.frame = frame
#         if not self.models:
#             return frame, []

#         # Run all models in parallel (2–4x faster than sequential)
#         futures = [
#             self.executor.submit(self.infer_single, (name, model))
#             for name, model in self.models.items()
#         ]

#         all_detections = []
#         annotated = frame.copy()

#         for future in futures:
#             name, detections = future.result()
#             if detections:
#                 all_detections.extend(detections)
#                 # Draw on-frame
#                 for d in detections:
#                     x1, y1, x2, y2 = map(int, d["bbox"])
#                     cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 0, 255), 2)
#                     label = f"{d['defect']} {d['confidence']:.2f}"
#                     cv2.putText(annotated, label, (x1, y1-10),
#                                 cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

#         return annotated, all_detections



# models/multi_model_engine.py — FINAL: Supports both dict and list model configs

import torch
import cv2
import os
import time
from ultralytics import YOLO
from concurrent.futures import ThreadPoolExecutor
from logger import get_logger
from models.alignment_pipelines import PIPELINES

class MultiModelEngine:
    def __init__(self, model_configs):
        self.logger = get_logger("MultiModel", folder="inference", max_mb=50)
        self.models = {}
        self.model_confs = {}  # per-model confidence thresholds
        self.pipelines = {}    # multi-step models (see alignment_pipelines.py), run instead of a plain predict
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.executor = ThreadPoolExecutor(max_workers=6)  # adjust as needed

        self.logger.info(f"Loading models on {self.device}...")

        # Handle BOTH formats: list (rover/peephole/pit) or dict (stream/fallback)
        if isinstance(model_configs, list):
            # Rover mode: list of dicts [ {name, model_path, confidence_threshold, ...}, ... ]
            for cfg in model_configs:
                name = cfg.get("name")
                if not name:
                    self.logger.error("Model config missing 'name' key — skipping")
                    continue

                path = cfg.get("model_path")
                if not path or not os.path.exists(path):
                    self.logger.error(f"Model path not found for {name}: {path}")
                    continue

                conf = cfg.get("confidence_threshold", 0.4)  # default 0.4 if missing
                iou = cfg.get("iou_threshold", 0.45)

                self.model_confs[name] = {"conf": conf, "iou": iou}

                try:
                    model = YOLO(path)
                    model.to(self.device)
                    self.models[name] = model
                    self.logger.info(f"Loaded {name} → {path} | conf: {conf}, iou: {iou}")
                except Exception as e:
                    self.logger.error(f"Failed to load {name}: {e}")

        elif isinstance(model_configs, dict):
            # Stream/fallback mode: dict of {name: config}
            for name, cfg in model_configs.items():
                if "pipeline" in cfg:
                    try:
                        pipeline = PIPELINES[cfg["pipeline"]](name, cfg, self.device)
                        self.pipelines[name] = pipeline
                        self.models[name] = pipeline
                        self.model_confs[name] = {"conf": cfg.get("conf", 0.4), "iou": cfg.get("iou", 0.45)}
                        self.logger.info(f"Loaded {name} → pipeline '{cfg['pipeline']}' | {pipeline.model_paths}")
                    except Exception as e:
                        self.logger.error(f"Failed to load pipeline {name}: {e}")
                    continue

                path = cfg.get("path")
                if not path or not os.path.exists(path):
                    self.logger.error(f"Model path not found for {name}: {path}")
                    continue

                conf = cfg.get("conf", 0.4)
                iou = cfg.get("iou", 0.45)

                self.model_confs[name] = {"conf": conf, "iou": iou}

                try:
                    model = YOLO(path)
                    model.to(self.device)
                    self.models[name] = model
                    self.logger.info(f"Loaded {name} → {path} | conf: {conf}, iou: {iou}")
                except Exception as e:
                    self.logger.error(f"Failed to load {name}: {e}")

        else:
            raise ValueError(f"Unsupported model_configs type: {type(model_configs)}")

        if not self.models:
            self.logger.error("No valid models loaded from config")
            raise RuntimeError("No models could be loaded")

        self.logger.info(f"Successfully loaded {len(self.models)} models")

    def infer_single(self, model_name_model_tuple):
        name, model = model_name_model_tuple
        start_time = time.time()

        try:
            # Get per-model thresholds from config
            conf_threshold = self.model_confs.get(name, {"conf": 0.4})["conf"]
            iou_threshold = self.model_confs.get(name, {"iou": 0.45})["iou"]

            if name in self.pipelines:
                detections = self.pipelines[name].run(self.frame)
                duration = time.time() - start_time
                if detections:
                    summary = ", ".join(
                        d["defect"]
                        + (f" ({d['max_dev_mm']}mm)" if "max_dev_mm" in d else "")
                        + (f" (blocks not aligned {d['blocks_not_aligned']}, detected: {', '.join(d['detected'])})"
                           if "blocks_not_aligned" in d else "")
                        for d in detections)
                    self.logger.info(f"{name} → {summary} | {duration:.2f}s")
                else:
                    self.logger.debug(f"{name} → no detections | {duration:.2f}s")
                return name, detections

            results = model.predict(
                source=self.frame,
                conf=conf_threshold,
                iou=iou_threshold,
                imgsz=640,
                device=self.device,
                verbose=False,
                stream=False,
                max_det=50
            )[0]

            detections = []
            for box in results.boxes:
                conf = float(box.conf.cpu())
                cls_id = int(box.cls.cpu())
                class_name = results.names.get(cls_id, f"class{cls_id}")
                defect_label = f"{name}_{class_name}" if class_name != name else name

                bbox = box.xyxy[0].cpu().numpy().astype(int).tolist()

                detections.append({
                    "defect": defect_label,
                    "confidence": round(conf, 3),
                    "bbox": bbox
                })

            duration = time.time() - start_time
            if detections:
                self.logger.info(f"{name} → {len(detections)} det(s) | {duration:.2f}s | conf≥{conf_threshold:.2f}")
            else:
                self.logger.debug(f"{name} → no detections | {duration:.2f}s")

            return name, detections

        except Exception as e:
            duration = time.time() - start_time
            self.logger.error(f"{name} CRASHED after {duration:.2f}s → {e}")
            return name, []

    def _apply_headwall_gate(self, results, frame_h):
        """Headwall/Fluewall results count only when BOTH the top and the bottom headwall are in frame
        (set "require_both_headwalls": false in the Headwall config to disable)."""
        gates = [p for p in self.pipelines.values()
                 if hasattr(p, "both_headwalls_in_frame") and getattr(p, "require_both", True)]
        if not gates or all(g.both_headwalls_in_frame(frame_h) for g in gates):
            return results
        dropped = [d["defect"] for n, dets in results if n in self.pipelines for d in dets]
        if dropped:
            self.logger.debug(f"Headwall gate: top+bottom headwall not both in frame → ignoring {dropped}")
        return [(n, [] if n in self.pipelines else dets) for n, dets in results]

    def run_inference(self, frame):
        self.frame = frame.copy()  # safety copy — never modify original
        if not self.models:
            return frame, []

        # Parallel inference across all models
        futures = [
            self.executor.submit(self.infer_single, (name, model))
            for name, model in self.models.items()
        ]

        all_detections = []
        annotated = frame.copy()
        results = [future.result() for future in futures]
        results = self._apply_headwall_gate(results, frame.shape[0])

        # Pipelines draw their own overlays first (headwall pastes its seg plot over the ROI),
        # then plain models draw boxes on top so nothing gets covered
        for name, detections in results:
            if detections and name in self.pipelines:
                self.pipelines[name].draw(annotated, detections)

        for name, detections in results:
            if not detections:
                continue
            for d in detections:
                d.pop("_overlay", None)
            all_detections.extend(detections)
            if name in self.pipelines:
                continue
            # Draw bounding boxes on annotated image
            for d in detections:
                x1, y1, x2, y2 = map(int, d["bbox"])
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 0, 255), 2)
                label = f"{d['defect']} {d['confidence']:.2f}"
                cv2.putText(annotated, label, (x1, y1-10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)

        return annotated, all_detections