# fta_defects.py — turns saved SAM detections into rows of fta_furnace_inspection (FTA Defects tab).
# Used live by consumer.py and by tools/backfill_fta.py for images already saved.

from datetime import datetime

# label prefix/suffix → (fta defect_type, severity). Labels not matched (e.g. *_aligned) are not defects.
FTA_DEFECTS = [
    ("Headwall_not_aligned", "headwall_misalignment", "High"),
    ("Fluewall_not_aligned", "fluewall_bend", "High"),
    ("Fluewall_slight_bend", "fluewall_bend", "Medium"),
    ("RedEye", "red_eye", "High"),
    ("_not_aligned", "corbel_plate_misalignment", "Medium"),   # CorbelPlate_*_not_aligned
]
RANK = {"High": 2, "Medium": 1, "Low": 0}


def classify(labels):
    """[(label, defect_type, severity)] for the labels that are real defects."""
    found = []
    for label in labels:
        for key, dtype, sev in FTA_DEFECTS:
            if label.startswith(key) or (key.startswith("_") and label.endswith(key)):
                found.append((label, dtype, sev))
                break
    return found


def insert_fta_defect(conn, camera, detection_id, labels, section=None, when=None):
    """Inserts one Pending row; returns defect_id, or None when the frame has no real defect / row exists."""
    found = classify(labels)
    if not found:
        return None
    _, dtype, severity = max(found, key=lambda f: RANK[f[2]])
    counts = {}
    for label, _, _ in found:
        counts[label] = counts.get(label, 0) + 1
    description = f"{camera} | " + ", ".join(f"{k} x{v}" for k, v in sorted(counts.items()))
    when = when or datetime.now()
    defect_id = f"SAM-{when.strftime('%Y%m%d-%H%M%S')}-{detection_id[:6]}"
    image_url = f"/api/fta/image/{detection_id}"
    try:
        section_no = int(section) if section and int(section) >= 1 else None
    except (TypeError, ValueError):
        section_no = None

    cur = conn.cursor()
    try:
        cur.execute("""
            INSERT INTO fta_furnace_inspection
            (section_no, pit_id, defect_id, inspection_type, inspection_datetime, image_id,
             raw_image_path, processed_image_path, defect_category, defect_type, description,
             defect_severity, status)
            VALUES (%s, NULL, %s, 'Before_Maintenance', %s, %s, %s, %s, 'Top View', %s, %s, %s, 'Pending')
            ON CONFLICT (image_id) DO NOTHING
        """, (section_no, defect_id, when, detection_id, image_url, image_url, dtype, description, severity))
        conn.commit()
        return defect_id if cur.rowcount else None
    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()
