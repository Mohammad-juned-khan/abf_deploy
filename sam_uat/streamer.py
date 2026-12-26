
## 9 april 2026- lagging in frame processing



# streamer.py
import cv2
import time 
import queue
import subprocess
import threading
import numpy as np
import redis
import base64
import pickle
from logger import get_logger
import os
from dotenv import load_dotenv

load_dotenv()

# OpenCV ignores "?rtsp_transport=tcp" in the URL; FFmpeg options must be set via this env var.
# TCP = no lost packets (UDP loss shows up as smeared / grey frames).
os.environ.setdefault("OPENCV_FFMPEG_CAPTURE_OPTIONS", "rtsp_transport;tcp|max_delay;500000")

MEDIAMTX_HOST = os.getenv("MEDIAMTX_HOST", "localhost")
MEDIAMTX_PORT = os.getenv("MEDIAMTX_PORT", "8554")
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")


class CameraStreamer:
    def __init__(self, camera_names, rtsp_url, fps_dict, stop_event):
        self.camera_names = camera_names
        self.rtsp_url = rtsp_url  # original camera URL (kept for reference/logging)
        self.fps_dict = fps_dict
        self.stop_event = stop_event

        stream_id = str(abs(hash(rtsp_url)) % 10000)
        self.logger = get_logger(f"streamer_{stream_id}", folder="streamers", max_mb=30)

        # Redis connection
        self.redis = redis.Redis(host=REDIS_HOST, port=6379, db=0, decode_responses=False)

        self.cap = None
        # Cameras in FULL_RES_CAMERAS keep their native resolution (needed for mm-based
        # alignment measurements); all others are squashed to 640x640 as before
        full_res = {c.strip() for c in os.getenv("FULL_RES_CAMERAS", "cam3").split(",") if c.strip()}
        self.target_size = None if set(camera_names) <= full_res else (640, 640)
        self.frame_interval = 0.05          # 20 FPS max
        self.max_consecutive_fails = 10     # fail threshold before forced reconnect
        self.maxlen = 10                    # Redis stream buffer size

        # FRAME_STEP="cam3:3" → read every frame at source speed, publish every 3rd one and keep a
        # large Redis buffer so the consumer processes each of them in order (none dropped)
        steps = dict(item.split(":") for item in os.getenv("FRAME_STEP", "").replace(" ", "").split(",") if ":" in item)
        self.frame_step = max([int(steps[c]) for c in camera_names if c in steps] or [0])
        if self.frame_step:
            self.frame_interval = 0
            self.maxlen = int(os.getenv("FRAME_STEP_BUFFER", 2000))

        # Build per-camera MediaMTX RTSP URLs
        self.mediamtx_urls = {
            name: f"rtsp://{MEDIAMTX_HOST}:{MEDIAMTX_PORT}/{name}"
            for name in camera_names
        }
        self.active_url = self.mediamtx_urls[camera_names[0]]

        self.logger.info(f"Initialized streamer | cameras: {self.camera_names} | frame_step: {self.frame_step or 'off (20 fps throttle)'}")
        self.logger.info(f"MediaMTX URLs: {self.mediamtx_urls}")

        # Clear stale frames from previous session
        self._flush_redis_streams()

    # ------------------------------------------------------------------
    # Redis helpers
    # ------------------------------------------------------------------

    def _flush_redis_streams(self):
        """Delete stale frames left in Redis from a previous run."""
        try:
            for name in self.camera_names:
                key = f"cam:{name}"
                deleted = self.redis.delete(key)
                self.logger.info(f"Flushed Redis key '{key}' (existed: {bool(deleted)})")
        except Exception as e:
            self.logger.warning(f"Redis flush failed: {e}")

    # ------------------------------------------------------------------
    # Connection helpers
    # ------------------------------------------------------------------

    def connect(self) -> bool:
        """
        Single connection attempt to MediaMTX.
        Tries TCP first (more stable for H.265), falls back to UDP.
        Returns True on success, False on failure.
        """
        if self.cap:
            self.cap.release()
            self.cap = None

        url = self.active_url
        self.logger.info(f"Connecting → {url}")

        # TCP attempt
        self.cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        if self.cap.isOpened():
            self.logger.info(f"Connected via TCP → {url}")
            return True

        # UDP fallback
        self.cap.release()
        self.cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        if self.cap.isOpened():
            self.logger.info(f"Connected via UDP → {url}")
            return True

        self.logger.error(f"Connection failed → {url}")
        self.cap.release()
        self.cap = None
        return False

    def connect_with_retry(self) -> bool:
        """
        Retry connection indefinitely until connected or stop_event is set.
        Backoff: 5 s → 10 s → 15 s → max 30 s per attempt.
        Returns True if connected, False if stop_event fired.
        """
        attempt = 0
        wait = 5

        while not self.stop_event.is_set():
            if self.connect():
                return True

            attempt += 1
            self.logger.warning(
                f"Reconnect attempt {attempt} failed — retrying in {wait}s"
            )

            # Interruptible sleep — exit early if stop_event fires
            for _ in range(wait):
                if self.stop_event.is_set():
                    return False
                time.sleep(1)

            wait = min(wait + 5, 30)   # exponential-ish backoff capped at 30s

        return False

    # ------------------------------------------------------------------
    # Main loop
    # ------------------------------------------------------------------

    def _publish_loop(self, pub_q):
        """Resize + JPEG-encode + push to Redis, off the reader thread."""
        frame_count = 0
        last_fps_time = time.time()
        while not self.stop_event.is_set():
            try:
                frame = pub_q.get(timeout=0.5)
            except queue.Empty:
                continue

            frame_resized = cv2.resize(frame, self.target_size) if self.target_size else frame
            ok, buffer = cv2.imencode('.jpg', frame_resized, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
            if not ok:
                continue
            payload = pickle.dumps({"image": base64.b64encode(buffer).decode(), "ts": time.time()})
            try:
                pipe = self.redis.pipeline()
                for name in self.camera_names:
                    pipe.xadd(f"cam:{name}", {"frame": payload}, maxlen=self.maxlen)
                pipe.execute()
            except redis.RedisError as e:
                self.logger.error(f"Redis publish error: {e}")

            frame_count += 1
            elapsed = time.time() - last_fps_time
            if elapsed >= 1.0:
                for name in self.camera_names:
                    self.fps_dict[name] = round(frame_count / elapsed, 2)
                frame_count = 0
                last_fps_time = time.time()

    # ------------------------------------------------------------------
    # ffmpeg reader: multi-threaded decoding keeps up with 1080p60 (OpenCV managed ~23 fps,
    # MediaMTX then dropped packets → smeared frames). ffmpeg also does the frame selection.
    # ------------------------------------------------------------------

    def _probe_size(self, url):
        try:
            out = subprocess.run(
                ["ffprobe", "-v", "error", "-rtsp_transport", "tcp", "-select_streams", "v:0",
                 "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", url],
                capture_output=True, text=True, timeout=20).stdout.strip().splitlines()
            w, h = map(int, out[0].split("x"))
            return w, h
        except Exception as e:
            self.logger.warning(f"ffprobe failed for {url}: {e}")
            return None

    def _start_ffmpeg(self, url):
        if self.frame_step:
            vf = f"select=not(mod(n\\,{self.frame_step}))"    # every Nth decoded frame
        else:
            vf = f"fps={round(1 / self.frame_interval)}"        # ~20 fps for live cameras
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-rtsp_transport", "tcp",
               "-i", url, "-an", "-vf", vf, "-fps_mode", "passthrough",
               "-pix_fmt", "bgr24", "-f", "rawvideo", "-"]
        return subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=10**8)

    def _read_exact(self, proc, n):
        """Read one raw frame (n bytes) from ffmpeg's buffered stdout; None at end of stream."""
        buf = bytearray(n)
        view = memoryview(buf)
        got = 0
        while got < n:
            k = proc.stdout.readinto(view[got:])
            if not k:
                return None
            got += k
        return buf

    def run(self):
        self.logger.info(f"Streamer starting → cameras: {self.camera_names}")
        url = self.active_url

        pub_q = queue.Queue(maxsize=int(os.getenv("STREAMER_QUEUE", 30)))
        threading.Thread(target=self._publish_loop, args=(pub_q,), daemon=True).start()

        wait = 3
        dropped = 0
        while not self.stop_event.is_set():
            # interruptible wait (startup / reconnect back-off)
            for _ in range(wait):
                if self.stop_event.is_set():
                    break
                time.sleep(1)
            if self.stop_event.is_set():
                break

            size = self._probe_size(url)
            if not size:
                self.logger.warning(f"Stream not available yet → {url}, retrying")
                wait = min(wait + 5, 30)
                continue
            w, h = size
            proc = self._start_ffmpeg(url)
            self.logger.info(f"Streaming active (ffmpeg) → {self.camera_names} | {w}x{h} | "
                             f"{'every ' + str(self.frame_step) + 'th frame' if self.frame_step else '20 fps'}")
            wait = 3
            frame_bytes = w * h * 3
            try:
                while not self.stop_event.is_set():
                    raw = self._read_exact(proc, frame_bytes)
                    if raw is None:
                        if not self.stop_event.is_set():
                            self.logger.error("ffmpeg stream ended — reconnecting")
                        break
                    frame = np.frombuffer(raw, np.uint8).reshape(h, w, 3)
                    try:
                        pub_q.put_nowait(frame)
                    except queue.Full:
                        dropped += 1
                        if dropped % 100 == 1:
                            self.logger.warning(f"Publisher behind — skipped {dropped} whole frames so far")
            finally:
                proc.kill()
                proc.wait()

        self.logger.info("Streamer stopped cleanly")

if __name__ == "__main__":
    import sys
    print("This module cannot be run directly")
    sys.exit(1)