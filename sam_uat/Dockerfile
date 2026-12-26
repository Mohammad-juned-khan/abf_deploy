##############################
# Stage 1 — BUILDER
##############################
FROM python:3.11-slim AS builder

WORKDIR /app

# Install system packages required only for building wheels
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    ffmpeg libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies inside /install directory
COPY requirements.txt .
RUN pip install --prefix=/install --no-cache-dir -r requirements.txt


##############################
# Stage 2 — RUNTIME (SMALL)
##############################
FROM python:3.11-slim

WORKDIR /app

# System packages needed only for running OpenCV + YOLO
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy installed python packages from builder
COPY --from=builder /install /usr/local

# Copy your project source code
COPY . .

CMD ["python", "main.py"]
