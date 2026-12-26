"""
Rover Data Transfer Portal
Copies a section's captures (photos, videos, measurements) from the receiver
Raspberry Pi to the server's local folder AND to MinIO, checks every file, then
can clear the section from the Pi.

Every setting is read ONLY from a file named .env in the same folder as this
script (no built-in defaults):
    PI_IP, PI_USER, PI_PASSWORD, PI_CAPTURE_DIR,
    MINIO_ENDPOINT, MINIO_SECURE, MINIO_BUCKET, MINIO_PREFIX,
    MINIO_ACCESS_KEY, MINIO_SECRET_KEY,
    LOCAL_DIR (ROVER_LOCAL_DIR in the environment overrides it),
    PG_HOST, PG_PORT, PG_USER, PG_PASSWORD, PG_DATABASE (environment or .env)

Install once:   pip install --upgrade streamlit paramiko minio psycopg2-binary
Run:            streamlit run transfer.py --theme.base light --theme.primaryColor "#1f8ae0"
"""

import base64
import datetime as dt
import html
import ipaddress
import json
import mimetypes
import os
import platform
import re
import shlex
import stat
import subprocess

import certifi
import paramiko
import psycopg2
import streamlit as st
import streamlit.components.v1 as components
import urllib3
from minio import Minio

st.set_page_config(page_title="Rover Data Transfer", page_icon="🛰️", layout="wide",
                   initial_sidebar_state="expanded")

if tuple(int(p) for p in re.findall(r"\d+", st.__version__)[:2]) < (1, 42):
    st.error("This portal needs a newer Streamlit. Run:  pip install --upgrade streamlit")
    st.stop()

# ---------------------------
# Configuration (all from .env)
# ---------------------------
ENV_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
PI_KEYS = ("PI_IP", "PI_USER", "PI_PASSWORD", "PI_CAPTURE_DIR")
MINIO_KEYS = ("MINIO_ENDPOINT", "MINIO_SECURE", "MINIO_BUCKET", "MINIO_PREFIX",
              "MINIO_ACCESS_KEY", "MINIO_SECRET_KEY")
LOCAL_KEYS = ("LOCAL_DIR",)

PG_KEYS = ("PG_HOST", "PG_PORT", "PG_USER", "PG_PASSWORD", "PG_DATABASE")

SECTION_RE = re.compile(r"^Section_\d+$")            # only folders like Section_15
HOST_RE = re.compile(r"^[A-Za-z0-9.-]+$")            # hostnames like rpie.local

# ---------------------------
# Look and feel
# ---------------------------
ICONS = {
    "truck": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/>'
             '<path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>'
             '<circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    "cpu": '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/>'
           '<path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/>'
           '<path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    "cloud": '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    "drive": '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6'
             'l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/>'
             '<line x1="10" x2="10.01" y1="16" y2="16"/>',
    "folder": '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4'
              'a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    "upload": '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>'
              '<path d="m8 17 4-4 4 4"/>',
    "trash": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>'
             '<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/>'
             '<line x1="14" x2="14" y1="11" y2="17"/>',
    "history": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
               '<path d="M12 7v5l4 2"/>',
    "check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "alert": '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/>'
             '<line x1="12" x2="12.01" y1="16" y2="16"/>',
    "inbox": '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16'
             'a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
}


def icon(name, size=20, color="#1f8ae0", stroke=1.8):
    """Line icon as an embedded image (Streamlit strips inline <svg> from HTML)."""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24" '
           f'fill="none" stroke="{color}" stroke-width="{stroke}" stroke-linecap="round" '
           f'stroke-linejoin="round">{ICONS[name]}</svg>')
    data = base64.b64encode(svg.encode()).decode()
    return f'<img src="data:image/svg+xml;base64,{data}" width="{size}" height="{size}" alt="" style="display:block">'


CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap');
:root{--blue:#1f8ae0;--blue2:#34aee9;--title:#1e7fd6;--ink:#1f2a37;--muted:#7a8898;--line:#e3edf5;
      --soft:#f4f9fd;--ok:#1f9d55;--bad:#e0464b;--idle:#98a6b5;}
.stApp, .stApp *:not([data-testid="stIconMaterial"]):not(code){font-family:'Outfit','Segoe UI',system-ui,sans-serif !important;}
.stApp{background:linear-gradient(180deg,#f6fbfe 0%,#edf6fb 100%);color:var(--ink);}
[data-testid="stHeader"]{background:transparent;}
[data-testid="stMainMenu"],[data-testid="stAppDeployButton"],[data-testid="stToolbarActions"],
[data-testid="stDecoration"],#MainMenu,footer{display:none !important;}
[data-testid="stMainBlockContainer"],.block-container{padding:1.3rem 2.2rem 2.5rem 2.2rem;max-width:1640px;}

/* Sidebar */
[data-testid="stSidebar"]{background:radial-gradient(150% 40% at 0% 100%,#cdeefa 0%,rgba(205,238,250,0) 70%),#ffffff;
  border-right:1px solid var(--line);}
[data-testid="stSidebarContent"]{background:transparent;}
.brand{display:flex;align-items:center;gap:12px;padding:2px 2px 18px 2px;}
.logo{width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#1f8ae0,#3cbcee);display:flex;
  align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(31,138,224,.30);}
.b-name{font-size:21px;font-weight:600;color:var(--ink);line-height:1.1;}
.b-sub{font-size:13px;color:var(--muted);}
.side-label{font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);margin:4px 4px 8px;font-weight:500;}
.side-item{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;margin-bottom:6px;
  color:var(--ink);font-size:16px;background:var(--soft);border:1px solid var(--line);}
.side-item .grow{flex:1;}
.state{font-size:12.5px;font-weight:500;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block;background:currentColor;}
.state.ok{color:var(--ok);} .state.fail{color:var(--bad);} .state.idle{color:var(--idle);}
.side-note{font-size:12.5px;color:var(--muted);line-height:1.5;padding:14px 4px 0;}
[data-testid="stSidebar"] [role="radiogroup"]{gap:6px;}
[data-testid="stSidebar"] [role="radiogroup"] label{background:#fff;border:1px solid var(--line);border-radius:12px;
  padding:10px 12px;width:100%;margin:0;}
[data-testid="stSidebar"] [role="radiogroup"] label:has(input:checked){background:#e6f2fb;border-color:#b9dbf3;}

/* Buttons */
.stButton > button{border-radius:10px;font-weight:500;min-height:44px;width:100%;transition:all .15s ease;}
.stButton > button[kind="primary"],[data-testid="stBaseButton-primary"]{background:linear-gradient(90deg,var(--blue),var(--blue2));
  border:none;color:#fff;box-shadow:0 6px 16px rgba(31,138,224,.25);}
.stButton > button[kind="primary"]:hover,[data-testid="stBaseButton-primary"]:hover{filter:brightness(1.05);
  box-shadow:0 8px 22px rgba(31,138,224,.35);color:#fff;}
.stButton > button[kind="secondary"],[data-testid="stBaseButton-secondary"]{background:#fff;color:var(--blue);border:1px solid #cfe3f3;}
.stButton > button:disabled{opacity:.5;box-shadow:none;}
.st-key-btn_refresh button{min-height:36px;}
.st-key-btn_check,.st-key-btn_transfer,.st-key-btn_clear,.st-key-btn_check .stButton,.st-key-btn_transfer .stButton,.st-key-btn_clear .stButton{width:100% !important;}
.st-key-btn_transfer button{min-height:48px;font-size:16px;}
.st-key-btn_clear button{background:#fff !important;color:var(--bad) !important;border:1px solid #f2c2c3 !important;box-shadow:none !important;}
.st-key-btn_clear button:hover{background:#fff5f5 !important;}

/* Header and stats */
.topbar{display:flex;align-items:center;justify-content:space-between;background:#fff;border-radius:16px;padding:12px 22px;
  box-shadow:0 4px 18px rgba(16,77,128,.06);border:1px solid #edf3f8;}
.tb-title{font-size:30px;font-weight:600;color:var(--title);letter-spacing:-.01em;}
.tb-right{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:flex-end;}
.pill{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;font-size:13.5px;font-weight:500;border:1px solid;}
.pill.ok{background:#eaf7f0;border-color:#c8ead7;color:var(--ok);}
.pill.fail{background:#fdeeee;border-color:#f6cfd0;color:var(--bad);}
.pill.idle{background:#f2f5f8;border-color:#e2e8ee;color:#6b7a8c;}
.tb-user{display:flex;align-items:center;gap:10px;padding-left:14px;margin-left:2px;border-left:1px solid var(--line);}
.avatar{width:40px;height:40px;border-radius:50%;background:#14365c;display:flex;align-items:center;justify-content:center;}
.u-name{font-size:16px;font-weight:500;color:var(--ink);line-height:1.15;}
.u-role{font-size:12.5px;color:var(--muted);}
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding:20px;border-radius:22px;
  background:linear-gradient(120deg,#bfe7f7 0%,#d8f1fa 55%,#c3eaf7 100%);}
.stat{background:rgba(255,255,255,.38);border:1px solid rgba(255,255,255,.85);border-radius:16px;padding:16px 22px 18px;
  box-shadow:0 8px 20px rgba(31,138,224,.07);min-width:0;}
.stat-k{font-size:15px;color:#3c4a5a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.stat-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;}
.stat-t{font-size:23px;font-weight:500;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.badge{min-width:54px;height:54px;padding:0 14px;border-radius:12px;background:#fff;display:flex;align-items:center;
  justify-content:center;font-size:24px;font-weight:600;color:var(--ink);box-shadow:0 4px 12px rgba(16,77,128,.08);flex-shrink:0;}
.sec-title{font-size:28px;font-weight:500;color:#2a95de;margin:4px 0 0;}
.alert{display:flex;gap:12px;align-items:flex-start;padding:13px 18px;border-radius:14px;font-size:14.5px;line-height:1.45;
  background:#fdeeee;color:#a3262b;border:1px solid #f6cfd0;}
.alert svg{flex-shrink:0;margin-top:1px;}
@media (max-width:1100px){.stats{grid-template-columns:1fr;}}

/* Cards */
[class*="st-key-card_"]{background:#fff;border-radius:18px;padding:22px 24px 24px;border:1px solid #edf3f8;
  box-shadow:0 8px 24px rgba(16,77,128,.06);min-height:400px;}
.st-key-card_history{min-height:0 !important;}
.card-head{display:flex;align-items:center;gap:12px;}
.card-ico{width:40px;height:40px;border-radius:11px;background:#e8f3fc;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.card-title{font-size:18px;font-weight:500;color:var(--ink);line-height:1.2;}
.card-sub{font-size:13.5px;color:var(--muted);}
.empty{min-height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#a3afbc;
  font-size:15px;text-align:center;gap:10px;padding:0 10px;}
.empty.short{min-height:110px;}
.saveas{font-size:13.5px;color:var(--muted);}
.saveas code{background:#eef6fc;color:#1565c0;padding:3px 8px;border-radius:6px;font-size:13px;}
.chip{display:flex;align-items:center;gap:10px;padding:11px 14px;background:var(--soft);border:1px solid var(--line);
  border-radius:12px;font-size:14.5px;color:var(--ink);}
.chip .grow{flex:1;} .chip .muted{color:var(--muted);font-size:13px;}
.result{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:12px;font-size:14px;line-height:1.45;}
.result svg{flex-shrink:0;margin-top:1px;}
.result.ok{background:#eaf7f0;color:#17723f;border:1px solid #c8ead7;}
.result.fail{background:#fdeeee;color:#a3262b;border:1px solid #f6cfd0;}
.notice{padding:12px 14px;border-radius:12px;font-size:14px;line-height:1.5;background:#fff8ea;color:#7a5200;border:1px solid #f3e0b5;}
[class*="st-key-card_"] label p{font-size:14px;color:#4a5868;font-weight:500;}
[data-baseweb="select"] > div,[data-testid="stDateInput"] [data-baseweb="input"]{border-radius:10px !important;
  background:#f6fafd !important;border-color:#dce8f2 !important;}
[data-testid="stProgress"] p{font-size:13px;color:var(--muted);}
.htable{width:100%;border-collapse:separate;border-spacing:0;font-size:14px;}
.htable th{text-align:left;font-weight:500;color:var(--muted);padding:10px 14px;background:var(--soft);}
.htable th:first-child{border-radius:10px 0 0 10px;} .htable th:last-child{border-radius:0 10px 10px 0;}
.htable td{padding:12px 14px;border-bottom:1px solid #eef3f7;color:var(--ink);}
.htable tr:last-child td{border-bottom:none;}
.tag{display:inline-block;padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:500;margin-right:4px;}
.tag.ok{background:#eaf7f0;color:var(--ok);} .tag.fail{background:#fdeeee;color:var(--bad);}
.tag.info{background:#e8f3fc;color:#1565c0;}
.drop{margin-top:10px;background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:14px;}
.drop summary{cursor:pointer;color:var(--blue);font-weight:500;}
.drop ul{margin:8px 0 0;padding-left:18px;max-height:160px;overflow:auto;}
</style>
"""

CLOCK_HTML = """<!doctype html><html><head><style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500&display=swap');
html,body{margin:0;background:transparent;font-family:'Outfit','Segoe UI',system-ui,sans-serif;}
.strip{display:flex;justify-content:space-between;align-items:center;background:#e8f3fa;border:1px solid #d9e9f4;
  border-radius:14px;padding:0 24px;height:52px;color:#1f2a37;box-sizing:border-box;}
.l{font-size:17px;font-weight:500;}
.r{display:flex;gap:14px;align-items:center;font-size:15px;color:#2b3a4a;}
.sep{color:#b7c7d6;} .r svg{display:block;}
</style></head><body><div class="strip"><div class="l">Shift Time</div><div class="r">
<span id="si"></span><span id="shift"></span><span class="sep">|</span><span id="date"></span>
<span class="sep">|</span>__CLOCK__<span id="time"></span></div></div>
<script>
const SUN='__SUN__', MOON='__MOON__';
const D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
const p=n=>String(n).padStart(2,'0');
function tick(){const d=new Date(),h=d.getHours();let s,i;
 if(h>=7&&h<15){s='Morning Shift 07:00 - 15:00';i=SUN;}
 else if(h>=15&&h<23){s='Afternoon Shift 15:00 - 23:00';i=SUN;}
 else{s='Night Shift 23:00 - 07:00';i=MOON;}
 document.getElementById('si').innerHTML=i;document.getElementById('shift').textContent=s;
 document.getElementById('date').textContent=D[d.getDay()]+', '+p(d.getDate())+' '+M[d.getMonth()]+' '+d.getFullYear();
 document.getElementById('time').textContent=(h%12||12)+':'+p(d.getMinutes())+':'+p(d.getSeconds())+(h<12?' AM':' PM');}
tick();setInterval(tick,1000);
</script></body></html>"""
ICONS["sun"] = ('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/>'
                '<path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/>'
                '<path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>')
ICONS["moon"] = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
ICONS["clock"] = '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
CLOCK_HTML = (CLOCK_HTML.replace("__CLOCK__", icon("clock", 18, "#1f8ae0"))
              .replace("__SUN__", icon("sun", 18, "#f5b400"))
              .replace("__MOON__", icon("moon", 18, "#5b6bd6")))


# ---------------------------
# Helpers
# ---------------------------
def read_env_file(path):
    """KEY=VALUE lines; blank lines and lines starting with # are skipped.
    Quotes around a value are removed. utf-8-sig handles Notepad's BOM."""
    values = {}
    with open(path, encoding="utf-8-sig") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            if line.startswith("export "):
                line = line[len("export "):]
            key, value = line.split("=", 1)
            key, value = key.strip(), value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
                value = value[1:-1]
            values[key] = value
    return values


def valid_host(host):
    try:
        ipaddress.ip_address(host)
        return True
    except ValueError:
        return bool(HOST_RE.match(host))


def ping(host):
    """True if the Pi answers one ping (Windows uses -n, Linux/macOS use -c).
    If ping can't run at all, return True and let the SSH login decide."""
    flag = "-n" if platform.system().lower() == "windows" else "-c"
    try:
        result = subprocess.run(["ping", flag, "1", host], capture_output=True,
                                text=True, timeout=10)
    except (OSError, subprocess.TimeoutExpired):
        return True
    return result.returncode == 0 and "unreachable" not in result.stdout.lower()


def connect(host, user, password):
    """Open an SSH connection to the Pi."""
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password, timeout=10)
    return client


def list_sections(sftp, folder):
    return sorted((e.filename for e in sftp.listdir_attr(folder)
                   if stat.S_ISDIR(e.st_mode) and SECTION_RE.match(e.filename)),
                  key=lambda n: int(n.split("_")[1]))


def remote_files(sftp, folder):
    """All files under a remote folder: list of (remote_path, relative_path, size)."""
    files = []
    for entry in sftp.listdir_attr(folder):
        path = f"{folder}/{entry.filename}"
        if stat.S_ISDIR(entry.st_mode):
            for remote, rel, size in remote_files(sftp, path):
                files.append((remote, f"{entry.filename}/{rel}", size))
        else:
            files.append((path, entry.filename, entry.st_size))
    return files


def split_endpoint(endpoint, https):
    """Accept 'host:port' or a pasted URL; return (host:port, use_https)."""
    endpoint = endpoint.strip()
    if endpoint.startswith("https://"):
        endpoint, https = endpoint[len("https://"):], True
    elif endpoint.startswith("http://"):
        endpoint, https = endpoint[len("http://"):], False
    return endpoint.rstrip("/"), https


def minio_client(endpoint, https, access_key, secret_key, quick=False):
    """quick=True gives up fast (connection check); otherwise allow slow uploads."""
    host, secure = split_endpoint(endpoint, https)
    http = urllib3.PoolManager(
        timeout=urllib3.Timeout(connect=5 if quick else 15, read=20 if quick else 300),
        retries=urllib3.Retry(total=1 if quick else 3, backoff_factor=0.3,
                              status_forcelist=[500, 502, 503, 504]),
        cert_reqs="CERT_REQUIRED", ca_certs=certifi.where())
    return Minio(host, access_key=access_key, secret_key=secret_key, secure=secure, http_client=http)


def minio_sizes(client, bucket, prefix):
    """{object_name: size} for everything under prefix/."""
    return {o.object_name: o.size
            for o in client.list_objects(bucket, prefix=prefix + "/", recursive=True)}


def human(size):
    for unit in ["B", "KB", "MB", "GB"]:
        if size < 1024:
            return f"{size:.1f} {unit}"
        size /= 1024
    return f"{size:.1f} TB"


def short(error):
    text = str(error).strip().splitlines()[0] if str(error).strip() else error.__class__.__name__
    return text[:220]


def files_text(n):
    return f"{n} file" if n == 1 else f"{n} files"


def esc(text):
    return html.escape(str(text))


def card_head(title, subtitle, icon_name):
    st.html(f'<div class="card-head"><div class="card-ico">{icon(icon_name, 20, "#1f8ae0")}</div>'
            f'<div><div class="card-title">{esc(title)}</div><div class="card-sub">{esc(subtitle)}</div></div></div>')


def empty_state(text, icon_name="inbox", short_box=False):
    st.html(f'<div class="empty{" short" if short_box else ""}">{icon(icon_name, 34, "#c3cfdb", 1.5)}'
            f'<div>{esc(text)}</div></div>')


def result_box(result):
    kind, text = result
    st.html(f'<div class="result {kind}">'
            f'{icon("check", 18, "#17723f") if kind == "ok" else icon("alert", 18, "#a3262b")}'
            f'<div>{esc(text)}</div></div>')


STATE_TEXT = {"ok": "Online", "fail": "Offline", "idle": "Not checked"}

def todays_inspections(cfg):
    """Today's rows of rover_initiations, newest first: [(section_no, closed)]. None if unreadable."""
    try:
        conn = psycopg2.connect(host=cfg["PG_HOST"], port=cfg["PG_PORT"] or 5432, user=cfg["PG_USER"],
                                password=cfg["PG_PASSWORD"], dbname=cfg["PG_DATABASE"], connect_timeout=4)
        try:
            with conn.cursor() as cur:
                cur.execute("SELECT section_no, closed_at IS NOT NULL FROM rover_initiations "
                            "WHERE (initiated_at AT TIME ZONE 'Asia/Kolkata')::date = "
                            "(now() AT TIME ZONE 'Asia/Kolkata')::date ORDER BY initiated_at DESC")
                return cur.fetchall()
        finally:
            conn.close()
    except Exception as e:
        print(f"Could not read rover_initiations: {e}")
        return None


def history_path(local_dir):
    return os.path.join(local_dir, ".transfer_history.json")


def load_history(local_dir):
    try:
        with open(history_path(local_dir), encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return []


def save_history(local_dir, history):
    try:
        os.makedirs(local_dir, exist_ok=True)
        with open(history_path(local_dir), "w", encoding="utf-8") as f:
            json.dump(history[:200], f)
    except OSError as e:
        print(f"Could not save transfer history: {e}")


def dropdown(label, items):
    body = "".join(f"<li>{esc(i)}</li>" for i in items) or "<li>None</li>"
    return f'<details class="drop"><summary>{esc(label)}</summary><ul>{body}</ul></details>'


# ---------------------------
# Page start
# ---------------------------
st.html(CSS)
S = st.session_state
for key, default in [("pi_status", "idle"), ("pi_msg", ""), ("pi_checked", None),
                     ("minio_status", "idle"), ("minio_msg", ""), ("minio_checked", None),
                     ("conn", None), ("minio_ok", None), ("folders", []), ("section_info", {}),
                     ("verified", False), ("copied_folder", None), ("last_result", None),
                     ("clean_result", None), ("clean_nonce", 0)]:
    if key not in S:
        S[key] = default

with st.sidebar:
    st.html(f'<div class="brand"><div class="logo">{icon("truck", 24, "#ffffff", 2)}</div>'
            f'<div><div class="b-name">Rover</div><div class="b-sub">Data Transfer Portal</div></div></div>')

if not os.path.exists(ENV_FILE):
    hint = " A file named .env.txt was found: rename it to .env." if os.path.exists(ENV_FILE + ".txt") else ""
    st.html(f'<div class="topbar"><div class="tb-title">Rover Data Transfer</div></div>')
    st.html(f'<div class="alert">{icon("alert", 20, "#a3262b")}<div><b>Settings file missing.</b> Create a file named '
            f'.env next to data_copy_app.py in {esc(os.path.dirname(ENV_FILE))}.{esc(hint)}</div></div>')
    st.stop()

env = read_env_file(ENV_FILE)
cfg = {key: env.get(key, "").strip() for key in PI_KEYS + MINIO_KEYS + LOCAL_KEYS}
cfg["PI_CAPTURE_DIR"] = cfg["PI_CAPTURE_DIR"].rstrip("/")
cfg["MINIO_PREFIX"] = cfg["MINIO_PREFIX"].strip("/")
cfg["LOCAL_DIR"] = os.environ.get("ROVER_LOCAL_DIR") or cfg["LOCAL_DIR"]
for key in PG_KEYS:
    cfg[key] = env.get(key) or os.environ.get(key, "")
S.history = load_history(cfg["LOCAL_DIR"])

pi_missing = [k for k in PI_KEYS if not cfg[k]]
minio_missing = [k for k in MINIO_KEYS if not cfg[k]]
secure_text = cfg["MINIO_SECURE"].lower()
if secure_text and secure_text not in ("true", "false"):
    minio_missing.append("MINIO_SECURE (must be true or false)")
minio_https = secure_text == "true"

pi_cfg = (cfg["PI_IP"], cfg["PI_USER"], cfg["PI_PASSWORD"], cfg["PI_CAPTURE_DIR"])
minio_cfg = (cfg["MINIO_ENDPOINT"], minio_https, cfg["MINIO_BUCKET"],
             cfg["MINIO_PREFIX"], cfg["MINIO_ACCESS_KEY"], cfg["MINIO_SECRET_KEY"])

# First visit, or .env changed since the last check: check again automatically.
if S.pi_checked != pi_cfg:
    S.pi_status, S.pi_msg, S.conn = "idle", "", None
    S.folders, S.section_info = [], {}
    S.verified, S.copied_folder = False, None
if S.minio_checked != minio_cfg:
    S.minio_status, S.minio_msg, S.minio_ok = "idle", "", None


def check_pi():
    S.pi_checked = pi_cfg
    S.conn = None
    ip, user, pw, capture_dir = pi_cfg
    if pi_missing:
        return "fail", f"Missing in .env: {', '.join(pi_missing)}"
    if not valid_host(ip):
        return "fail", "PI_IP in .env is not a valid IP address or hostname."
    if not ping(ip):
        return "fail", "Receiver Pi is not reachable. Check the LAN cable and that this laptop is on the same network."
    try:
        ssh = connect(ip, user, pw)
    except paramiko.AuthenticationException:
        return "fail", "Receiver Pi rejected the login. Check PI_USER and PI_PASSWORD in .env."
    except Exception as e:
        return "fail", f"Could not log in to the receiver Pi: {short(e)}"
    try:
        sftp = ssh.open_sftp()
        names = list_sections(sftp, capture_dir)
        sftp.close()
    except FileNotFoundError:
        return "fail", "Captures folder not found on the receiver Pi. Check PI_CAPTURE_DIR in .env."
    except Exception as e:
        return "fail", f"Could not read the receiver Pi: {short(e)}"
    finally:
        ssh.close()
    S.folders, S.section_info, S.conn = names, {}, pi_cfg
    return "ok", ""


def check_minio():
    S.minio_checked = minio_cfg
    S.minio_ok = None
    if minio_missing:
        return "fail", f"Missing in .env: {', '.join(minio_missing)}"
    try:
        client = minio_client(cfg["MINIO_ENDPOINT"], minio_https, cfg["MINIO_ACCESS_KEY"],
                              cfg["MINIO_SECRET_KEY"], quick=True)
        if not client.bucket_exists(cfg["MINIO_BUCKET"]):
            return "fail", "MinIO is reachable, but the bucket set in MINIO_BUCKET doesn't exist."
    except Exception as e:
        return "fail", f"Could not reach MinIO storage: {short(e)}"
    S.minio_ok = minio_cfg
    return "ok", ""


# ---------------------------
# Sidebar
# ---------------------------
with st.sidebar:
    st.html('<div class="side-label">Connections</div>')
    side_status = st.empty()
    check_clicked = st.button("Check Connections", type="primary", icon=":material/sync:", key="btn_check")
    spin_area = st.container()
    st.html('<div class="side-note">Every file is checked after the transfer. A section can be deleted '
            'from the Pi only after it is verified in both local storage and MinIO.</div>')

if check_clicked or S.pi_status == "idle" or S.minio_status == "idle":
    with spin_area, st.spinner("Checking connections..."):
        if check_clicked or S.pi_status == "idle":
            S.pi_status, S.pi_msg = check_pi()
        if check_clicked or S.minio_status == "idle":
            S.minio_status, S.minio_msg = check_minio()

connected = S.pi_status == "ok"
store_name, store_icon = "MinIO Storage", "cloud"
store_state, store_text = S.minio_status, STATE_TEXT[S.minio_status]

side_status.html(
    f'<div class="side-item">{icon("cpu", 20, "#1f8ae0")}<span class="grow">Receiver Pi</span>'
    f'<span class="state {S.pi_status}"><span class="dot"></span>{STATE_TEXT[S.pi_status]}</span></div>'
    f'<div class="side-item">{icon(store_icon, 20, "#1f8ae0")}<span class="grow">{store_name}</span>'
    f'<span class="state {store_state}"><span class="dot"></span>{store_text}</span></div>')

# ---------------------------
# Header, shift strip, alerts
# ---------------------------
st.html(
    f'<div class="topbar"><div class="tb-title">Rover Data Transfer</div><div class="tb-right">'
    f'<span class="pill {S.pi_status}"><span class="dot"></span>Receiver Pi · {STATE_TEXT[S.pi_status]}</span>'
    f'<span class="pill {store_state}"><span class="dot"></span>{store_name} · {store_text}</span>'
    f'<div class="tb-user"><div class="avatar">{icon("truck", 20, "#ffffff", 2)}</div>'
    f'<div><div class="u-name">Rover Inspection</div><div class="u-role">Data transfer station</div></div></div>'
    f'</div></div>')
components.html(CLOCK_HTML, height=54)

alerts = []
if S.pi_status == "fail":
    alerts.append(("Receiver Pi", S.pi_msg))
if S.minio_status == "fail":
    alerts.append(("MinIO storage", S.minio_msg + " Transfers are still saved in local storage."))
if not cfg["LOCAL_DIR"]:
    alerts.append(("Local storage", "Add LOCAL_DIR to .env."))
for title, msg in alerts:
    st.html(f'<div class="alert">{icon("alert", 20, "#a3262b")}<div><b>{esc(title)}</b> · {esc(msg)}</div></div>')

inspections = todays_inspections(cfg)

# Keep the selected section valid; default to the latest initiated section that is on the Pi.
if S.folders and S.get("section") not in S.folders:
    on_pi = {int(n.split("_")[1]): n for n in S.folders}
    S.section = next((on_pi[s] for s, _ in (inspections or []) if s in on_pi), S.folders[0])
selected = S.get("section") if S.folders else None

info = None
if connected and selected:
    if selected not in S.section_info:
        try:
            host, user, pw, capture_dir = S.conn
            ssh = connect(host, user, pw)
            sftp = ssh.open_sftp()
            found = remote_files(sftp, f"{capture_dir}/{selected}")
            sftp.close()
            ssh.close()
            S.section_info[selected] = (len(found), sum(size for _, _, size in found))
        except Exception:
            pass
    info = S.section_info.get(selected)

today_sections = {}
for number, closed in (inspections or []):
    today_sections.setdefault(number, "Closed" if closed else "Active")  # newest row wins
stat_cards = [
    ("Available on Receiver Pi", "Sections", str(len(S.folders)) if connected else "–",
     dropdown("Section numbers", [f"Section {n.split('_')[1]}" for n in S.folders])),
    (f"Selected · {selected} · {human(info[1])}" if info else "Selected Section",
     "Files to Transfer", str(info[0]) if info else "–", ""),
    ("Rover Inspections Today", "Sections", "–" if inspections is None else str(len(today_sections)),
     dropdown("Section numbers", [f"Section {n} · {state}" for n, state in today_sections.items()])),
]
st.html('<div class="stats">' + "".join(
    f'<div class="stat"><div class="stat-k">{esc(k)}</div><div class="stat-row">'
    f'<div class="stat-t">{esc(t)}</div><div class="badge">{esc(v)}</div></div>{extra}</div>'
    for k, t, v, extra in stat_cards) + '</div>')
if inspections is None:
    st.caption("Could not read the rover initialisation table. Check the PG_ settings.")

st.html('<div class="sec-title">Section Transfer</div>')

# ---------------------------
# Cards: select, transfer, clean up
# ---------------------------
col1, col2, col3 = st.columns(3, gap="medium")
target_name = None

with col1:
    with st.container(key="card_select"):
        card_head("Select Section", "Sections captured on the receiver Pi", "folder")
        if not connected:
            empty_state("Connect to the receiver Pi to see its sections", "cpu")
        else:
            if not S.folders:
                empty_state("No section folders on the receiver Pi yet", "folder")
            else:
                insp_date = st.date_input("Inspection date", key="insp_date", format="DD/MM/YYYY")
                section = st.selectbox("Section", S.folders, key="section")
                target_name = f"{section}_{insp_date.strftime('%Y-%m-%d')}"
                st.html(f'<div class="saveas">Saved as <code>{esc(target_name)}</code></div>')
            if st.button("Refresh List", icon=":material/refresh:", key="btn_refresh"):
                S.pi_status, S.pi_msg = check_pi()
                st.rerun()

with col2:
    with st.container(key="card_transfer"):
        card_head("Transfer", "Copy the section, then verify every file", "upload")
        if S.last_result:
            result_box(S.last_result)
        if not connected:
            reason = "Connect to the receiver Pi first"
        elif not cfg["LOCAL_DIR"]:
            reason = "Add LOCAL_DIR to .env"
        elif not target_name:
            reason = "Select a section to transfer"
        else:
            reason = None

        if reason:
            empty_state(reason, "upload", short_box=bool(S.last_result))
        else:
            st.html(f'<div class="chip">{icon("drive", 20, "#1f8ae0")}<span class="grow">Local storage + MinIO</span>'
                    f'<span class="muted">Destination</span></div>'
                    f'<div class="chip" style="margin-top:8px">{icon("folder", 20, "#1f8ae0")}'
                    f'<span class="grow">{esc(selected)}</span><span class="muted">'
                    f'{esc(f"{files_text(info[0])} · {human(info[1])}" if info else "Source")}</span></div>')
            if st.button("Transfer Data", type="primary", icon=":material/cloud_upload:", key="btn_transfer"):
                bar = st.progress(0.0, text="Starting...")
                host, user, pw, capture_dir = S.conn
                when = dt.datetime.now().strftime("%d/%m %I:%M %p")
                entry = {"time": when, "section": selected, "saved_as": target_name, "files": "–",
                         "size": "–", "dest": "Local + MinIO", "status": "Failed",
                         "cleared": False}
                try:
                    ssh = connect(host, user, pw)
                    sftp = ssh.open_sftp()
                    try:
                        files = remote_files(sftp, f"{capture_dir}/{selected}")
                        total = sum(size for _, _, size in files)
                        entry["files"], entry["size"] = len(files), human(total)
                        if not files:
                            raise RuntimeError("The section folder on the Pi is empty")

                        # 1. Pi -> local storage (via a .part file, so a cut-off copy is never read)
                        local_folder = os.path.join(cfg["LOCAL_DIR"], target_name)
                        local_path = lambda rel: os.path.join(local_folder, *rel.split("/"))
                        done = 0
                        for i, (remote, rel, size) in enumerate(files, start=1):
                            local = local_path(rel)
                            os.makedirs(os.path.dirname(local), exist_ok=True)
                            if not (os.path.exists(local) and os.path.getsize(local) == size):
                                bar.progress(min(done / total, 1.0) if total else (i - 1) / len(files),
                                             text=f"Copying {rel}  ·  {i} of {len(files)}")
                                sftp.get(remote, local + ".part")
                                os.replace(local + ".part", local)
                            done += size
                        missing = [rel for _, rel, size in files
                                   if not os.path.exists(local_path(rel))
                                   or os.path.getsize(local_path(rel)) != size]
                    finally:
                        sftp.close()
                        ssh.close()

                    # 2. local storage -> MinIO
                    minio_error = None
                    if not missing:
                        try:
                            if not S.minio_ok:
                                S.minio_status, S.minio_msg = check_minio()
                            if not S.minio_ok:
                                raise RuntimeError(S.minio_msg)
                            m_endpoint, m_https, m_bucket, m_prefix, m_access, m_secret = S.minio_ok
                            object_prefix = f"{m_prefix}/{target_name}"
                            mc = minio_client(m_endpoint, m_https, m_access, m_secret)
                            existing = minio_sizes(mc, m_bucket, object_prefix)
                            for i, (_, rel, size) in enumerate(files, start=1):
                                obj = f"{object_prefix}/{rel}"
                                if existing.get(obj) != size:
                                    bar.progress((i - 1) / len(files), text=f"Uploading {rel}  ·  {i} of {len(files)}")
                                    ctype = mimetypes.guess_type(rel)[0] or "application/octet-stream"
                                    mc.fput_object(m_bucket, obj, local_path(rel), content_type=ctype)
                            bar.progress(1.0, text="Verifying files...")
                            uploaded = minio_sizes(mc, m_bucket, object_prefix)
                            short_count = sum(1 for _, rel, size in files
                                              if uploaded.get(f"{object_prefix}/{rel}") != size)
                            if short_count:
                                raise RuntimeError(f"{short_count} file(s) missing or different in MinIO")
                        except Exception as e:
                            minio_error = short(e)
                    if missing:
                        entry["status"] = "Incomplete"
                        S.last_result = ("fail", f"{selected}: {len(missing)} file(s) missing or different. "
                                                 f"Start the transfer again; finished files are skipped.")
                        S.verified, S.copied_folder = False, None
                    elif minio_error:
                        entry["status"], entry["dest"] = "Local only", "Local"
                        S.last_result = ("fail", f"{selected} saved in local storage, but not in MinIO: {minio_error}")
                        S.verified, S.copied_folder = False, None
                    else:
                        entry["status"] = "Verified"
                        S.last_result = ("ok", f"{selected} transferred and verified · {files_text(len(files))} · "
                                               f"{human(total)}")
                        S.verified, S.copied_folder, S.clean_result = True, selected, None
                except Exception as e:
                    S.last_result = ("fail", f"Transfer failed: {short(e)}")
                    S.verified, S.copied_folder = False, None
                S.history.insert(0, entry)
                save_history(cfg["LOCAL_DIR"], S.history)
                st.rerun()

with col3:
    with st.container(key="card_clean"):
        card_head("Clean Up Pi", "Free space after a verified transfer", "trash")
        if S.clean_result:
            result_box(S.clean_result)
        if not (connected and S.verified and S.copied_folder):
            empty_state("Available after a verified transfer", "trash", short_box=bool(S.clean_result))
        else:
            folder = S.copied_folder
            st.html(f'<div class="notice"><b>{esc(folder)}</b> is safely stored and verified. Delete it from '
                    f'the receiver Pi to free space. This cannot be undone.</div>')
            confirm = st.checkbox(f"I confirm deleting {folder} from the Pi",
                                  key=f"confirm_{folder}_{S.clean_nonce}")
            if st.button("Delete from Pi", icon=":material/delete:", disabled=not confirm, key="btn_clear"):
                if not SECTION_RE.match(folder):
                    S.clean_result = ("fail", "Unexpected folder name; nothing deleted.")
                else:
                    host, user, pw, capture_dir = S.conn
                    try:
                        ssh = connect(host, user, pw)
                        # Captures are owned by root (written by Docker), so sudo is needed.
                        cmd = f"sudo -S -p '' rm -rf -- {shlex.quote(f'{capture_dir}/{folder}')}"
                        stdin, stdout, stderr = ssh.exec_command(cmd)
                        stdin.write(pw + "\n")
                        stdin.flush()
                        code = stdout.channel.recv_exit_status()
                        err = stderr.read().decode().strip()
                        ssh.close()
                        if code == 0:
                            S.clean_result = ("ok", f"{folder} deleted from the receiver Pi")
                            S.folders = [f for f in S.folders if f != folder]
                            S.section_info.pop(folder, None)
                            for h in S.history:
                                if h["section"] == folder and h["status"] == "Verified":
                                    h["cleared"] = True
                            save_history(cfg["LOCAL_DIR"], S.history)
                            S.verified, S.copied_folder = False, None
                            S.clean_nonce += 1
                        else:
                            S.clean_result = ("fail", f"Could not delete: {err or 'unknown error'}")
                    except Exception as e:
                        S.clean_result = ("fail", f"Could not delete: {short(e)}")
                st.rerun()

# ---------------------------
# History
# ---------------------------
with st.container(key="card_history"):
    card_head("Transfer History", "All transfers, newest first", "history")
    if not S.history:
        empty_state("No transfers yet", "history", short_box=True)
    else:
        rows = []
        for h in S.history:
            kind = "ok" if h["status"] == "Verified" else "fail"
            tags = f'<span class="tag {kind}">{esc(h["status"])}</span>'
            if h.get("cleared"):
                tags += '<span class="tag info">Deleted from Pi</span>'
            rows.append(f'<tr><td>{esc(h["time"])}</td><td>{esc(h["section"])}</td><td>{esc(h["saved_as"])}</td>'
                        f'<td>{esc(h["files"])}</td><td>{esc(h["size"])}</td><td>{esc(h["dest"])}</td>'
                        f'<td>{tags}</td></tr>')
        st.html('<table class="htable"><thead><tr><th>Time</th><th>Section</th><th>Saved as</th><th>Files</th>'
                '<th>Size</th><th>Destination</th><th>Status</th></tr></thead><tbody>'
                + "".join(rows) + '</tbody></table>')