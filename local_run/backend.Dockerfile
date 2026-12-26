# Same as Backend/Dockerfile, but the two hardcoded UAT engine URLs point at the local engine.
FROM python:3.11-slim
WORKDIR /app
RUN apt-get update && apt-get install -y gcc libpq-dev && rm -rf /var/lib/apt/lists/*
# Slow-network settings: keep finished wheels in a build cache and resume broken downloads.
ENV PIP_DEFAULT_TIMEOUT=90 PIP_RETRIES=15 PIP_RESUME_RETRIES=50
RUN pip install --no-cache-dir --upgrade "pip>=25.1"
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt
COPY . .
RUN sed -i 's#http://192.168.2.240:9005#http://ai-engine:9000#g' modules/fta/service.py modules/rover/service.py \
 && ! grep -n '192.168.2.240' modules/fta/service.py modules/rover/service.py
EXPOSE 8001
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
