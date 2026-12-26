# minio_loader.py — FINAL: DYNAMIC CURRENT DAY FOLDERS + TIMESTAMP SORTING (IMAGES ONLY)

import os
import re
import urllib3
from dotenv import load_dotenv
from minio import Minio
from minio.error import S3Error
import logging
from io import BytesIO
from datetime import datetime
from rover_parser import parse_inspection_filename

load_dotenv()

logger = logging.getLogger("minio_loader")
logger.setLevel(logging.INFO)
console_handler = logging.StreamHandler()
console_handler.setFormatter(logging.Formatter('%(asctime)s - %(levelname)s - %(message)s'))
logger.addHandler(console_handler)

SUPPORTED_IMAGE_EXT = (".jpg", ".jpeg", ".png")
SECTION_DIR_RE = re.compile(r"^Section_0*(\d+)_(\d{4}-\d{2}-\d{2})$")

class MinioLoader:
    def __init__(self):
        self.endpoint = os.getenv("MINIO_ENDPOINT", "miniio.moreyeahsai.com")
        self.access_key = os.getenv("MINIO_ACCESS_KEY")
        self.secret_key = os.getenv("MINIO_SECRET_KEY")
        self.bucket = os.getenv("MINIO_BUCKET", "test")
        self.secure = os.getenv("MINIO_SECURE", "True").lower() == "true"

        self.prefix = os.getenv("MINIO_PREFIX", "").strip("/")
        self.local_dir = os.getenv("ROVER_LOCAL_DIR", "datapull")

        self.client = Minio(
            self.endpoint,
            http_client=urllib3.PoolManager(
                timeout=urllib3.Timeout(connect=5, read=60),
                retries=urllib3.Retry(total=1, backoff_factor=0.3)),
            access_key=self.access_key,
            secret_key=self.secret_key,
            secure=self.secure
        )
        


    @staticmethod
    def _matches(name, section, date):
        m = SECTION_DIR_RE.match(name)
        return bool(m) and m.group(2) == date and (section is None or int(m.group(1)) == int(section))

    @staticmethod
    def _is_inspectable(path):
        """An image whose file name tells the router which area it shows."""
        name = os.path.basename(path)
        return name.lower().endswith(SUPPORTED_IMAGE_EXT) and bool(parse_inspection_filename(name)["area"])

    def minio_images(self, section=None, date=None):
        """Object names under Section_N_<date>/, at the bucket root or under MINIO_PREFIX."""
        date = date or datetime.now().strftime("%Y-%m-%d")
        roots = [""] + ([f"{self.prefix}/"] if self.prefix else [])
        images = []
        for root in roots:
            for obj in self.client.list_objects(self.bucket, prefix=root, recursive=False):
                if obj.is_dir and self._matches(obj.object_name[len(root):].rstrip("/"), section, date):
                    images += [o.object_name for o in
                               self.client.list_objects(self.bucket, prefix=obj.object_name, recursive=True)
                               if self._is_inspectable(o.object_name)]
        return sorted(images)

    def local_images(self, section=None, date=None):
        """File paths under <local_dir>/Section_N_<date>/."""
        date = date or datetime.now().strftime("%Y-%m-%d")
        if not os.path.isdir(self.local_dir):
            return []
        images = []
        for name in os.listdir(self.local_dir):
            if self._matches(name, section, date):
                for folder, _, files in os.walk(os.path.join(self.local_dir, name)):
                    images += [os.path.join(folder, x) for x in files if self._is_inspectable(x)]
        return sorted(images)

    def find_source(self, section=None, date=None):
        """'minio' if MinIO has images, else 'local' if the local folder has them, else None."""
        try:
            if self.minio_images(section, date):
                return "minio"
        except Exception as e:
            logger.error(f"MinIO check failed, trying local storage: {e}")
        return "local" if self.local_images(section, date) else None

    def tof1_distances(self, image_paths, source):
        """{image path: tof1 distance in metres}, from Section_N_tof_distances.txt beside each image.
        tof1 is the UART sensor; lines without a UART= reading are ignored."""
        readings, result = {}, {}
        for path in image_paths:
            folder, name = os.path.split(path)
            if folder not in readings:
                section = re.match(r"Section_\d+", os.path.basename(folder))
                tof_file = f"{folder}/{section.group(0) if section else ''}_tof_distances.txt"
                try:
                    if source == "minio":
                        data = self.download_image(tof_file)
                        text = data.getvalue().decode("utf-8", "replace") if data else ""
                    else:
                        with open(tof_file, encoding="utf-8", errors="replace") as f:
                            text = f.read()
                except Exception as e:
                    logger.warning(f"No ToF file {tof_file}: {e}")
                    text = ""
                readings[folder] = {n.strip(): int(mm) / 1000 for n, mm in
                                    re.findall(r"^(.+?):\s*UART\s*=\s*(\d+)\s*mm", text, re.MULTILINE)}
            if name in readings[folder]:
                result[path] = readings[folder][name]
        logger.info(f"ToF1 distance found for {len(result)} of {len(image_paths)} images")
        return result

    def get_image_timestamp(self, object_name):
        """Get 'X-Amz-Meta-Original-Timestamp' from metadata, parse to datetime"""
        try:
            stat = self.client.stat_object(self.bucket, object_name)
            ts_str = stat.metadata.get('X-Amz-Meta-Original-Timestamp')
            if ts_str:
                # Assume format 'YYYY-MM-DD HH:MM:SS'
                return datetime.strptime(ts_str, '%Y-%m-%d %H:%M:%S')
            return datetime.min  # Fallback
        except S3Error as e:
            logger.error(f"Error getting metadata for {object_name}: {e}")
            return datetime.min

    def download_image(self, object_name):
        """Download as BytesIO"""
        try:
            response = self.client.get_object(self.bucket, object_name)
            return BytesIO(response.read())
        except S3Error as e:
            logger.error(f"Error downloading {object_name}: {e}")
            return None

    def load_all_images(self, section=None, date=None, source=None):
        """(name, BytesIO) for one section/date, or every section of today when not given."""
        source = source or self.find_source(section, date)
        all_images = []
        if source == "minio":
            for path in sorted(self.minio_images(section, date), key=self.get_image_timestamp):
                data = self.download_image(path)
                if data:
                    all_images.append((path, data))
        elif source == "local":
            for path in self.local_images(section, date):
                with open(path, "rb") as f:
                    all_images.append((path, BytesIO(f.read())))
        logger.info(f"Loaded {len(all_images)} images from {source or 'nowhere'}")
        return all_images
