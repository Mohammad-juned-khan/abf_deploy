


import re
import os

def parse_inspection_filename(filename):
    """
    Parses rover-captured filename and returns metadata dict
    Now also captures Pit number as 'pit_no'
    """
    filename = os.path.basename(filename)

    section_match   = re.search(r"Section_(\d+)", filename, re.IGNORECASE)
    fluewall_match  = re.search(r"FlueWall_(\d+)", filename, re.IGNORECASE)
    peephole_match  = re.search(r"Peephole_(\d+)", filename, re.IGNORECASE)
    pit_match       = re.search(r"Pit_(\d+)", filename, re.IGNORECASE)
    view_match      = re.search(r"view(\d+)", filename, re.IGNORECASE)
    pos_match       = re.search(r"_(top|mid|lower)\.", filename, re.IGNORECASE)

    meta = {
        'filename': filename,
        'section': int(section_match.group(1)) if section_match else None,
        'fw_no': int(fluewall_match.group(1)) if fluewall_match else None,
        'area': None,
        'location': int(peephole_match.group(1)) if peephole_match else None,  # Peephole number
        'pit_no': int(pit_match.group(1)) if pit_match else None,              # ← NEW: Pit number
        'view_no': int(view_match.group(1)) if view_match else None,
        'position': pos_match.group(1) if pos_match else None
    }

    if peephole_match:
        meta['area'] = 'Peephole'
    elif pit_match:
        meta['area'] = 'Pit'

    return meta