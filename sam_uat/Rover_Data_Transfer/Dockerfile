FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir "streamlit>=1.42" paramiko minio psycopg2-binary
CMD ["streamlit", "run", "transfer.py", "--server.port", "8501", "--server.address", "0.0.0.0", \
     "--server.headless", "true", "--theme.base", "light", "--theme.primaryColor", "#1f8ae0"]
