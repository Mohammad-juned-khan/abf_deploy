"""Final validation (from defect_scripts/final_validation.py): back anodes of a packet are filled
from the latest single anode OCR records, and the result goes to anode_packets_final."""
import json
from datetime import timedelta

from common import get_connection


def fetch_recent_ocr_records(before_time, window_min, limit=20):
    with get_connection() as conn, conn.cursor() as cur:
        cur.execute("""SELECT anode_ocr_number FROM anode_ocr
                       WHERE "timestamp" <= %s AND "timestamp" >= %s
                         AND anode_ocr_number <> 'OCR_FAILED'
                         AND anode_ocr_number NOT IN (     -- already used in a saved packet
                             SELECT jsonb_array_elements_text(anode_ocr_number) FROM anode_packets_final
                             WHERE "timestamp" >= %s AND jsonb_typeof(anode_ocr_number) = 'array')
                       ORDER BY "timestamp" DESC, sn DESC LIMIT %s""",
                    (before_time, before_time - timedelta(minutes=window_min),
                     before_time - timedelta(minutes=window_min), limit))
        rows = [r[0] for r in cur.fetchall()]
    conn.close()
    return rows


def fill_missing_back_anodes(anodes, reference):
    """anodes: list by position, "NA" marks a back anode. Returns (filled list, mapping text)."""
    filled, notes = list(anodes), []
    spare = [(i, v) for i, v in enumerate(reference) if v not in anodes]   # not already in packet
    back = 0
    for pos, value in enumerate(anodes):
        if value != "NA":
            continue
        back += 1
        if spare:
            ref, filled[pos] = spare.pop(0)
            notes.append(f"back_anode{back}=ref[{ref}]")
        else:
            filled[pos] = "MISSING"
    return filled, f"filled_{len(notes)}_values: {', '.join(notes)}" if notes else "filled_0_values"


def finalize_packet(packet_no, anodes, timestamp, image, window_min=60):
    filled, mapping = fill_missing_back_anodes(anodes, fetch_recent_ocr_records(timestamp, window_min))
    with get_connection() as conn, conn.cursor() as cur:
        cur.execute("""INSERT INTO anode_packets_final
                           (packet_no, anode_ocr_number, "timestamp", image, mapping_info)
                       VALUES (%s, %s, %s, %s, %s)""",
                    (packet_no, json.dumps(filled), timestamp, image, mapping))
    conn.close()
    return filled
