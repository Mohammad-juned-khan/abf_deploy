

# webrtc_viewer.py

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
import requests

app = FastAPI()

MEDIAMTX_HOST = "localhost"
WEBRTC_PORT = 8089                  # Changed to match new WebRTC port

@app.get("/", response_class=HTMLResponse)
def viewer():
    try:
        paths = requests.get(f"http://{MEDIAMTX_HOST}:9997/v3/paths/list").json()
        camera_names = [p["name"] for p in paths.get("items", [])]
    except Exception:
        camera_names = ["cam1", "cam2"]  # Fallback if request fails

    camera_names.sort()
    cols = 2 if len(camera_names) > 1 else 1
    grid = f"display:grid;grid-template-columns:repeat({cols}, 1fr);gap:20px;padding:20px;"

    html = f"""
    <html>
    <head>
        <title>SAM Live View - {len(camera_names)} Camera(s)</title>
        <style>
            body {{ background:#000; color:#0f0; font-family:Arial; margin:0; }}
            h1 {{ text-align:center; padding:20px; }}
            iframe {{ width:100%; height:80vh; border:3px solid lime; border-radius:10px; }}
        </style>
    </head>
    <body>
        <h1>SAM LIVE VIEW - {len(camera_names)} ACTIVE CAMERA(S)</h1>
        <div style="{grid}">
    """

    for cam in camera_names:
        html += f"""
        <div>
            <h2 style="text-align:center;">{cam.upper()}</h2>
            <iframe src="http://{MEDIAMTX_HOST}:{WEBRTC_PORT}/{cam}/"></iframe>
        </div>
        """

    html += """
        </div>
    </body>
    </html>
    """
    return HTMLResponse(html)