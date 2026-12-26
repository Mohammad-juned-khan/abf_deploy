# sync-mediamtx-config.py
# ONLY updates the paths section at the end of mediamtx.yml
# Keeps everything else exactly the same as your frontend file

import configparser
import os
import sys

CUSTOM_CONFIG_PATH = "custom.config"
MEDIAMTX_YML_PATH = "/home/hindalco/mediamtx/mediamtx.yml"

def sync_mediamtx_config():
    print("=== Starting Safe MediaMTX Config Sync ===")

    if not os.path.exists(CUSTOM_CONFIG_PATH):
        print(f"ERROR: {CUSTOM_CONFIG_PATH} not found")
        sys.exit(1)

    if not os.path.exists(MEDIAMTX_YML_PATH):
        print(f"ERROR: mediamtx.yml not found at {MEDIAMTX_YML_PATH}")
        sys.exit(1)

    # Read custom.config with interpolation disabled (for %40)
    config = configparser.ConfigParser(interpolation=None)
    config.read(CUSTOM_CONFIG_PATH)

    if not config.has_section("cameras"):
        print("ERROR: No [cameras] section in custom.config")
        sys.exit(1)

    # Read the entire mediamtx.yml as text (to preserve exact format)
    with open(MEDIAMTX_YML_PATH, 'r') as f:
        lines = f.readlines()

    # Find where the paths section starts at the end
    paths_start = -1
    for i, line in enumerate(lines):
        if line.strip().startswith("paths:"):
            paths_start = i
            break

    if paths_start == -1:
        print("ERROR: Could not find 'paths:' section in mediamtx.yml")
        sys.exit(1)

    # Keep everything until paths section, then rebuild only paths
    new_lines = lines[:paths_start + 1]   # Keep header + "paths:"

    # Add all_others as default
    new_lines.append("  all_others:\n")
    new_lines.append("    source: publisher\n\n")

    # Add cameras from custom.config in your exact format
    for cam_name, rtsp_url in config["cameras"].items():
        url = rtsp_url.strip()

        new_lines.append(f"  {cam_name}:\n")
        new_lines.append(f"    source: {url}\n")
        new_lines.append("    rtspTransport: tcp\n\n")

        new_lines.append(f"    runOnReady: >\n")
        new_lines.append(f"      ffmpeg -rtsp_transport tcp\n")
        new_lines.append(f"      -i {url}\n")
        new_lines.append("      -an\n")
        new_lines.append("      -c:v libx264\n")
        new_lines.append("      -preset ultrafast\n")
        new_lines.append("      -tune zerolatency\n")
        new_lines.append("      -pix_fmt yuv420p\n")
        new_lines.append("      -profile:v baseline\n")
        new_lines.append("      -level 3.1\n")
        new_lines.append(f"      -f rtsp rtsp://127.0.0.1:8554/{cam_name}_h264\n\n")

        new_lines.append(f"  {cam_name}_h264:\n")
        new_lines.append("    source: publisher\n\n")

        print(f"✓ Added: {cam_name} and {cam_name}_h264")

    # Write back the file
    with open(MEDIAMTX_YML_PATH, 'w') as f:
        f.writelines(new_lines)

    print(f"\n✅ Sync completed successfully!")
    print(f"   Updated {len(config['cameras'])} cameras in:")
    print(f"   {MEDIAMTX_YML_PATH}")
    print("\n   Now restart MediaMTX: docker compose restart mediamtx")

if __name__ == "__main__":
    sync_mediamtx_config()