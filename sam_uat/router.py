
## dynamic model and respective script calling -   2/2/2026



# router.py — Dynamic routing for rover mode

import os
import importlib.util
from ultralytics import YOLO
from rover_parser import parse_inspection_filename
import logging
from logger import get_logger

logger = get_logger("router", folder="logs")

# Area → list of (model + inference script) configs
# Add new defects by appending to the list
AREA_DEFECT_MAP = {
    "Peephole": [
        {
            "model_path": "models/peephole/topblock_melt_model.pt",
            "script_path": "defect_scripts/topblock_melt.py"
        },
        {
            "model_path": "models/peephole/pinching_of_wall_model.pt",
            "script_path": "defect_scripts/Pinching_wall.py"
        },
        {
            "model_path": "models/peephole/tiebrick_crack_model.pt",
            "script_path": "defect_scripts/Tiebrick_crack.py"
        },
        {
            "model_path": "models/peephole/peephole_ring_model.pt",
            "script_path": "defect_scripts/Peephole_ring.py"
        }

    ],
    "Pit": [
        {
            "model_path": "models/pit/verticalcrack.pt",
            "script_path": "defect_scripts/verticalcrack.py"
        },
        {
            "model_path": "models/pit/cokestick.pt",
            "script_path": "defect_scripts/cokestick.py"
        },
        {
            "model_path": "models/pit/bulge_model.pt",
            "script_path": "defect_scripts/bulge.py"
        },
        {
            "model_path": "models/pit/combined_fluewall_model.pt",
            "script_path": "defect_scripts/combined_defects.py"
        },
        # {
        #     "model_path": "models/pit/interlocking_disturbed_model.pt",
        #     "script_path": "defect_scripts/interlocking_brick.py"
        # },
        # {
        #     "model_path": "models/pit/brick_damage_model.pt",
        #     "script_path": "defect_scripts/brick_defect.py"
        # }

    ]
    # "Fluewall": [
    #     {
    #         "model_path": "models/fluewall/cokestick.pt",
    #         "script_path": "defect_scripts/cokestick.py"
    #     }

    # ]
}

def ai_router(frame, filename):
    """
    Dynamic routing for rover:
    - Parse area from filename
    - Run all configured models/scripts for that area
    Returns list of detections + meta
    """
    meta = parse_inspection_filename(filename)
    area = meta.get('area')

    all_detections = []
    meta['failed_models'] = []

    if not area or area not in AREA_DEFECT_MAP:
        logger.warning(f"No routing rule for area '{area}' in {filename}")
        return all_detections, meta

    defect_configs = AREA_DEFECT_MAP[area]

    for cfg in defect_configs:
        model_path = cfg["model_path"]
        script_path = cfg["script_path"]

        logger.info(f"Running inference for area {area} → model {model_path} | script {script_path}")

        if not os.path.exists(script_path):
            logger.error(f"Script not found: {script_path}")
            meta['failed_models'].append(model_path)
            continue

        try:
            # Load inference script dynamically
            spec = importlib.util.spec_from_file_location("defect_module", script_path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)

            # Load model
            model = YOLO(model_path)

            # Run process_frame
            if hasattr(module, 'process_frame'):
                _, detections = module.process_frame(frame, model_path, model)
                all_detections.extend(detections)
            else:
                logger.error(f"No process_frame function in {script_path}")
                meta['failed_models'].append(model_path)

        except Exception as e:
            logger.error(f"Failed to process {script_path}: {e}")
            meta['failed_models'].append(model_path)

    return all_detections, meta