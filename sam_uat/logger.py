
# logger.py — FINAL ULTIMATE VERSION
# → Console: ONLY system start, imports, health, errors
# → Files:   ALL logs (including every detection)
# → Daily rotation + perfect cleanup

import logging
from logging.handlers import TimedRotatingFileHandler
import os

def get_logger(name: str, folder: str = "main", max_mb: int = 50):
    log_dir = os.path.join("logs", folder)
    os.makedirs(log_dir, exist_ok=True)

    logger = logging.getLogger(name)
    if logger.handlers:
        return logger  # already configured

    # Base level for file (captures everything)
    logger.setLevel(logging.INFO)
    logger.propagate = False  # prevent double logging

    # 1. FILE HANDLER — DAILY ROTATION (gets ALL logs including detections)
    file_handler = TimedRotatingFileHandler(
        filename=os.path.join(log_dir, f"{name}.log"),
        when="midnight",
        interval=1,
        backupCount=90,
        encoding="utf-8"
    )
    file_handler.setFormatter(logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    ))
    logger.addHandler(file_handler)

    # 2. CONSOLE HANDLER — ONLY IMPORTANT SYSTEM MESSAGES (NO detection spam)
    class ImportantFilter(logging.Filter):
        def filter(self, record):
            # Only show these messages in console
            msg = record.getMessage().lower()
            important_keywords = [
                "starting", "started", "stop", "shutdown", "health", "alive",
                "error", "failed", "exception", "crash", "warning",
                "opencv", "cuda", "redis", "mediamtx", "main.py",
                "system", "loading", "config", "initializing"
            ]
            return any(k in msg for k in important_keywords) or record.levelno >= logging.WARNING

    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)
    console_handler.addFilter(ImportantFilter())
    console_handler.setFormatter(logging.Formatter(
        "→ %(levelname)-8s | %(message)s"
    ))
    logger.addHandler(console_handler)

    return logger

