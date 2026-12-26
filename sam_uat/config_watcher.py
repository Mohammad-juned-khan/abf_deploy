
# config_watcher.py — FINAL: Updates the CORRECT mediamtx.yml (used by viewer)

from ruamel.yaml import YAML
import time
import os

# -----------------------------------------
# PATHS — ALWAYS TARGET THE WORKING FILE (mediamtx\mediamtx.yml)
# -----------------------------------------
if os.path.exists("custom.config"):  # Local Windows
    CUSTOM_CONFIG = "custom.config"
    MEDIA_MTX_YAML = "mediamtx/mediamtx.yml"  # ← CORRECT FILE (used by viewer)
    print("Running LOCALLY — updating mediamtx/mediamtx.yml")
else:  # Docker
    CUSTOM_CONFIG = "/app/custom.config"
    MEDIA_MTX_YAML = "/mediamtx/mediamtx.yml"  # ← Mount this folder in compose
    print("Running in DOCKER — updating /mediamtx/mediamtx.yml")

yaml = YAML()
yaml.preserve_quotes = True
yaml.indent(mapping=2, sequence=4, offset=2)

# -----------------------------------------
# LOAD custom.config
# -----------------------------------------
def load_custom_config():
    cams = {}
    try:
        with open(CUSTOM_CONFIG, "r", encoding="utf-8") as f:
            lines = f.readlines()

        current = None
        for line in lines:
            line = line.strip()
            if line.startswith("[") and line.endswith("]"):
                current = line[1:-1]
            elif "=" in line and current:
                key, value = line.split("=", 1)
                cams[key.strip()] = value.strip()
    except Exception as e:
        print(f"Error reading custom.config: {e}")
    return cams

# -----------------------------------------
# LOAD mediamtx.yml
# -----------------------------------------
def load_mediamtx_yaml():
    try:
        with open(MEDIA_MTX_YAML, "r", encoding="utf-8") as f:
            return yaml.load(f)
    except Exception as e:
        print(f"Error loading mediamtx.yml: {e}")
        return {}

# -----------------------------------------
# UPDATE paths section
# -----------------------------------------
def update_mediamtx_yaml(cameras):
    data = load_mediamtx_yaml()
    if "paths" not in data:
        data["paths"] = {}

    new_paths = {}
    for cam, url in cameras.items():
        new_paths[cam] = {"source": url}
        if url.startswith("rtsp://"):
            new_paths[cam]["rtspTransport"] = "tcp"   # UDP times out on some sources

    data["paths"] = new_paths

    try:
        with open(MEDIA_MTX_YAML, "w", encoding="utf-8") as f:
            yaml.dump(data, f)
        print("✅ mediamtx/mediamtx.yml updated successfully (viewer will reload)")
    except Exception as e:
        print(f"Error writing mediamtx.yml: {e}")

# -----------------------------------------
# MAIN LOOP
# -----------------------------------------
def main_loop():
    print(f"🔍 Config Watcher STARTED — watching {CUSTOM_CONFIG}")
    last_content = ""

    while True:
        try:
            with open(CUSTOM_CONFIG, "r", encoding="utf-8") as f:
                new_content = f.read()

            if new_content != last_content:
                print("\n🔄 Change detected → updating viewer config...")
                cams = load_custom_config()
                update_mediamtx_yaml(cams)
                last_content = new_content
                print("✅ Viewer config synced\n")

            time.sleep(2)
        except KeyboardInterrupt:
            print("\n❌ Watcher stopped")
            break
        except Exception as e:
            print(f"Error: {e}")
            time.sleep(5)

if __name__ == "__main__":
    main_loop()