"""Shared config, database and image helpers for the anode module."""
import json
import os
from datetime import datetime

import cv2
import psycopg2
import pytz
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_FILE = os.path.join(BASE_DIR, "anode_config.json")
LOG_DIR = os.path.join(BASE_DIR, "logs")

load_dotenv("/app/.env")


def load_config():
    with open(CONFIG_FILE) as f:
        return json.load(f)


def now_ist():
    return datetime.now(pytz.timezone("Asia/Kolkata")).replace(tzinfo=None)


def get_connection():
    return psycopg2.connect(
        host=os.getenv("PG_HOST"), port=int(os.getenv("PG_PORT", 5432)),
        user=os.getenv("PG_USER"), password=os.getenv("PG_PASSWORD"),
        dbname=os.getenv("PG_DATABASE", "hindalco"), connect_timeout=10)


def jpeg(img):
    ok, buf = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
    return psycopg2.Binary(buf.tobytes()) if ok else None
