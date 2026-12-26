# tools/backfill_fta.py — add already-saved detection images to the FTA Defects tab.
#   python tools/backfill_fta.py logs/detections/2026-11-24 cam3
# Reads <time>_<camera>_sec<section>_<detection_id>.jpg names, takes the full label list from
# logs/consumers/<camera>.log (falls back to detections.defect_type) and inserts Pending rows.
import ast, glob, os, re, sys
from datetime import datetime
import psycopg2

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from fta_defects import insert_fta_defect

folder, camera = sys.argv[1], sys.argv[2]
base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

labels_by_id = {}
log_path = os.path.join(base, "logs", "consumers", f"{camera}.log")
if os.path.exists(log_path):
    for line in open(log_path, errors="replace"):
        m = re.search(r"SAVED id=(\S+).*?all=(\[[^\]]*\])", line)
        if m:
            labels_by_id[m.group(1)] = ast.literal_eval(m.group(2))

conn = psycopg2.connect(host=os.environ["PG_HOST"], port=os.environ.get("PG_PORT", 5432),
                        user=os.environ["PG_USER"], password=os.environ["PG_PASSWORD"],
                        dbname=os.environ.get("PG_DATABASE", "hindalco"))
cur = conn.cursor()
added = skipped = 0
for path in sorted(glob.glob(os.path.join(folder, f"*_{camera}_sec*_*.jpg"))):
    m = re.match(r"(\d{6})_" + camera + r"_sec([^_]+)_(.+)\.jpg$", os.path.basename(path))
    if not m:
        continue
    hhmmss, section, det_id = m.groups()
    cur.execute("SELECT timestamp, defect_type FROM detections WHERE detection_id = %s", (det_id,))
    row = cur.fetchone()
    if not row:
        print(f"skip {det_id}: not in detections table"); skipped += 1; continue
    when, defect_type = row
    labels = labels_by_id.get(det_id) or [defect_type]
    section = section if section.isdigit() and len(section) >= 2 else None   # single digits were OCR noise
    defect_id = insert_fta_defect(conn, camera, det_id, labels, section, when)
    print(f"{'ADDED ' + defect_id if defect_id else 'skip (no defect / exists)'} | {os.path.basename(path)} | {labels}")
    added += bool(defect_id); skipped += not defect_id
print(f"done: {added} added, {skipped} skipped")
