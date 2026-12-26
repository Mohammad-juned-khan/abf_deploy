# Same as sam_uat/Dockerfile.ai, but with CPU PyTorch (several GB smaller than the CUDA build).
FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y ffmpeg libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*
# Slow-network settings: keep finished wheels in a build cache and resume broken downloads.
ENV PIP_DEFAULT_TIMEOUT=90 PIP_RETRIES=15 PIP_RESUME_RETRIES=50
RUN pip install --no-cache-dir --upgrade "pip>=25.1"
RUN --mount=type=cache,target=/root/.cache/pip pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt fastapi uvicorn
COPY . .
CMD ["uvicorn", "control_api:app", "--host", "0.0.0.0", "--port", "9000"]
