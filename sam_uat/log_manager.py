

# log_manager.py — FINAL FIXED FOR YOUR EXACT PATHS
import os
import gzip
import shutil
from datetime import datetime, timedelta

LOG_ROOT = "logs"

def get_retention_days(filepath):
    """Return retention days based on YOUR exact paths"""
    path = filepath.lower()
    
    # 6 Camera logs → 24 hours
    if "\\consumers\\" in path and any(f"camera{i}" in path for i in range(1, 7)):
        return 1
    
    # Inference log → 5 days
    if "\\inference\\multimodel.log" in path:
        return 5
    
    # Notification log → 7 days
    if "\\notifications\\graph.log" in path:
        return 7
    
    # Streamers folder → 30 days
    if "\\streamers\\" in path:
        return 30
    
    # Main log → 30 days
    if path.endswith("main.log"):
        return 30
    
    return 30  # default

def compress_old_logs():
    cutoff = datetime.now() - timedelta(days=1)
    for root, dirs, files in os.walk(LOG_ROOT):
        for file in files:
            if file.endswith(".log"):
                filepath = os.path.join(root, file)
                try:
                    mtime = datetime.fromtimestamp(os.path.getmtime(filepath))
                    if mtime < cutoff:
                        gz_path = filepath + ".gz"
                        if not os.path.exists(gz_path):
                            with open(filepath, 'rb') as f_in:
                                with gzip.open(gz_path, 'wb') as f_out:
                                    shutil.copyfileobj(f_in, f_out)
                            os.remove(filepath)
                            print(f"COMPRESSED → {file}")
                except Exception as e:
                    print(f"Compress failed {file}: {e}")

def delete_old_logs():
    now = datetime.now()
    deleted = 0
    for root, dirs, files in os.walk(LOG_ROOT):
        for file in files:
            if file.endswith((".log", ".gz")):
                filepath = os.path.join(root, file)
                try:
                    mtime = datetime.fromtimestamp(os.path.getmtime(filepath))
                    age_days = (now - mtime).days
                    keep_days = get_retention_days(filepath)
                    
                    if age_days > keep_days:
                        os.remove(filepath)
                        deleted += 1
                        print(f"DELETED ({age_days} days old) → {filepath}")
                except Exception as e:
                    print(f"Error: {filepath} | {e}")
    print(f"\nTOTAL FILES DELETED: {deleted}")

def enforce_max_size():
    for root, dirs, files in os.walk(LOG_ROOT):
        for file in files:
            if file.endswith(".log"):
                filepath = os.path.join(root, file)
                try:
                    if os.path.getsize(filepath) > 100_000_000:  # 100MB
                        open(filepath, 'w').close()
                        print(f"TRUNCATED oversized → {file}")
                except: pass

if __name__ == "__main__":
    print("═" * 80)
    print(f" AI LOG CLEANUP — {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("═" * 80)
    
    compress_old_logs()
    enforce_max_size()
    delete_old_logs()
    
    print("═" * 80)
    print(" CLEANUP COMPLETE — ALL LOGS MANAGED PERFECTLY!")
    print("═" * 80)

