# MASTER_CONTEXT_TRANSFER.md

Hindalco UAT: Rover inspection flow, Data Transfer portal, Anode OCR module
Conversation span: 2026-12-07 to 2026-12-19 (document written 2026-12-21)
Workspace root: `/home/aiteam/ai_team/Juned/Hindalco_UAT_17nov`
Assistant used during the work: Claude Code (Sonnet 5.5) in the VS Code extension.

> Secrets are **redacted** in this document. Names of variables are given, values are not. Values that were never shown in the conversation are marked **Unknown**.

---

## Table of contents

1. [How to read this document / provenance](#1-how-to-read-this-document--provenance)
2. [Project background and requirements](#2-project-background-and-requirements)
3. [Technical architecture](#3-technical-architecture)
4. [Technical reference data](#4-technical-reference-data) (ports, containers, env, DB, paths, formats)
5. [Component deep-dives](#5-component-deep-dives) (rover flow, transfer portal, tof1, failure handling, anode module, RBAC)
6. [Chronological development history](#6-chronological-development-history)
7. [Troubleshooting and error log](#7-troubleshooting-and-error-log)
8. [Decision log](#8-decision-log)
9. [Current project status](#9-current-project-status)
10. [Working context: how the user works](#10-working-context-how-the-user-works)
11. [Command and configuration reference](#11-command-and-configuration-reference)
12. [INSTRUCTIONS FOR THE NEXT AI](#12-instructions-for-the-next-ai)
13. [Completeness audit](#13-completeness-audit)

---

## 1. How to read this document / provenance

- Sources: the full session transcript (`632efa06-b0e5-4501-909b-d3ee6f901719.jsonl`, 1198 lines, readable and read for this document) plus the assistant's own working knowledge of the final code. Tool outputs inside the transcript were only partly preserved as text, so some command outputs are described from the assistant's replies, not verbatim.
- Labels used: **[User]** = stated by the user. **[Observed]** = seen by the assistant in a command output. **[Assistant]** = implemented or proposed by the assistant. **[Unknown]** = not available.
- The conversation is one long session. Early parts were compacted once; the full text was recovered from the transcript file.
- Nothing has been committed to git. The repo (`/home/aiteam/ai_team`, branch `master`, main branch `main`) shows all project folders as untracked. Git user: "Mohd Zufran" (as reported by the harness).

---

## 2. Project background and requirements

### 2.1 What the system is
A Hindalco furnace (smelter) inspection platform, UAT deployment on one server (`192.168.2.240`). Three code areas under `Hindalco_UAT_17nov`:

| Folder | Role |
|---|---|
| `sam_uat/` | "SAM" AI engine: YOLO-based defect detection (FTA camera streams, rover images), control API, Redis, MediaMTX, rover data-transfer portal, and now the anode module |
| `Backend/` | FastAPI backend (port 8001) with JWT login and role/permission checks; the single API surface used by the frontend |
| `Fronted_code/` | React + Vite frontend (served by nginx, port 3010). Note the folder name spelling `Fronted_code` |

### 2.2 Business purpose [inferred from conversation, not stated as such by the user]
- **FTA** (fume treatment area) cameras: real-time defect detection on streams.
- **Rover**: a robot photographs furnace flue walls (Peephole images) and Pits per Section; images are inspected by AI for defects (e.g. top block melt, cracks, bulges, coke stick), results stored in PostgreSQL with severity.
- **Anode**: read anode numbers (single anodes and 7-anode packets) from camera streams, validate and store them for traceability.

### 2.3 Requirements the user stated (in order)

1. **MinIO rover flow** [User, 2026-12-07]: MinIO now runs in a container (console on 9001); the `.env` endpoint is old. Make the rover flow work.
2. **Close button triggers rover inspection** [User]: clicking Close should call `POST /trigger-rover-pipeline` and start inspection.
3. **Integrate Streamlit Pi data-transfer app** [User, 2026-12-08]: choose the best approach (button to another tab vs URL).
4. **Detailed spec for the transfer flow** [User]:
   - One script connects to the Raspberry Pi and loads data to MinIO.
   - A "Data Transfer" button beside "Initialize Rover" (Analytics → Rover Initialize) opens another tab.
   - Box listing sections available on the Pi (dropdown).
   - Box listing sections inspected **today**, taken from the rover initialisation table.
   - Section transfer: ask date + section, then a transfer button.
   - Save to **both** MinIO and local server storage (`sam_uat/datapull`).
   - Show transfer history.
5. **Close logic** [User, confirmed twice]: on Close, check MinIO for the section and date. If data exists, start inspection. If not, check local `datapull` for the same date folder. If data exists, start inspection. If neither has data, the row is **not closed** and shows **On Hold**.
6. **tof1 pixel-to-real conversion** [User, 2026-12-10]: the UART ToF sensor is named **tof1**. Its reading is the camera-to-wall distance when each image is captured and replaces the guessed value. For the 13-location measurements use tof1 + tof2 + camera width.
7. **Test rover detection** with data uploaded at `rover/Section_08_2026-12-10`.
8. **Failed-model handling** [User: "yes make that change"]: a model that fails must never be saved as "no defect".
9. **vertical_crack mapping** [User]: "i implemented proper mapping but why not working? resolve it".
10. **Anode OCR question** [User, 2026-12-19]: is OCR logic integrated for single anode and packet?
11. **Anode module** [User, 2026-12-19]:
    - On the Anode Stream page add anode Start and Stop Detection buttons.
    - Two RTSP streams for two **zones** (analogous to FTA1 / FTA2): "zone1" and "zone2" as checkboxes; start both together or at different times.
    - Single anode OCR script: `sam_uat/defect_scripts/singleanodeocr.py`.
    - Packet OCR script: `defect_scripts/packet.py`; proper packet tracking logic: `defect_scripts/boxlogic.py` ("was working fine").
    - Final validation: `defect_scripts/final_validation.py`, compares the single OCR table and packet OCR table, saves to a separate table.
    - It must be a **separate module/folder**; model file `defect_scripts/besttttttt_5feb_anode.pt`; **do not affect anything else**.
12. **Old URLs only for now** [User]: use the existing camera URLs (cam1, cam2). Two packet anodes were unreadable because the video was unclear (user acknowledgement, not a request).
13. **RBAC** [User]: add port 9006 into the main RBAC flow of the Backend ("i guess this is where all APIs are added; correct me if wrong"). The assistant confirmed Backend is correct.
14. **Table maintenance check** [User]: "have you properly maintained table for OCR flow, packet OCR flow and final validation".

### 2.4 Non-functional expectations and constraints
- Do not break existing flows ("dont affect anything else").
- UAT server is shared; the GPU is shared (see 7.7).
- Responses should be short for bug fixes and answers (stored memory, see section 10).
- No authentication existed on the engine APIs (9005); the Backend is the authenticated gateway.

---

## 3. Technical architecture

### 3.1 System overview

```mermaid
flowchart LR
  subgraph Browser
    FE[React frontend :3010]
  end
  subgraph Server["Server 192.168.2.240"]
    BE[uat-backend FastAPI :8001]
    ENG[uat-sam-ai-engine control_api :9005 -> 9000]
    ANO[uat-sam-anode-engine api :9006 bridge only]
    PORTAL[uat-sam-rover-transfer Streamlit :8501]
    MTX[uat-sam-mediamtx RTSP 8554 inside net]
    REDIS[(uat-sam-redis)]
    MINIO[(minio-april S3 :9000 console :9001)]
    DP[/sam_uat/datapull/]
    PG[(PostgreSQL hindalco :5432)]
  end
  PI[Raspberry Pi receiver 192.168.0.x]
  CAMS[IP cameras / streams]
  FE -->|JWT + permissions| BE
  BE -->|Close: trigger-rover-pipeline| ENG
  BE -->|FTA start/pause| ENG
  BE -->|anode zones/start/stop 172.17.0.1:9006| ANO
  BE --> PG
  FE -->|Data Transfer button, new tab| PORTAL
  PORTAL -->|SFTP| PI
  PORTAL --> DP
  PORTAL --> MINIO
  ENG --> MINIO
  ENG --> DP
  ENG --> PG
  ENG --> REDIS
  CAMS --> MTX
  MTX --> ENG
  MTX --> ANO
  ANO --> PG
```

### 3.2 Frontend
- React + Vite, Tailwind-style classes, `sonner` toasts (`<Toaster richColors position="top-right" />` in `src/App.jsx`), axios instance `src/api/axiosInstance.jsx` (adds `Authorization: Bearer <access_token>` from localStorage; baseURL `VITE_BASE_URL`).
- `Fronted_code/.env`: `VITE_BASE_URL=http://192.168.2.240:8001`.
- Built by `docker build -t uat-frontend .` (Node 18 build stage, nginx:alpine serve stage, `nginx.conf`), run **without compose**: `docker run -d --name uat-frontend --restart unless-stopped -p 3010:80 uat-frontend`.
- Pages touched: `src/pages/RoverInitialize/{RoverInitialize,RoverInitializeTable}.jsx`, `src/pages/AnodeStream/{AnodeStream,AnodeDetectionControl}.jsx`.
- Existing anode pages: `AnodeDetails` (reads `anode_ocr`), `AnodePackets` (reads `anode_packets_final`), `AnodeStream` (camera tiles).
- Camera tiles on Anode Stream: `GET {VITE_BASE_URL}/api/fta/cameras` (camera list from `Backend/modules/fta/custom.config`: base `http://192.168.2.240:8088`, cameras `cam1`, `cam2`, `cam3`); only first 2 shown via `cameras.slice(0, 2)`.

### 3.3 Backend
- FastAPI, port 8001, container `uat-backend`, **no volume mounts**: deploy by `docker cp` then `docker restart`.
- Permission model: `core/security.py` `require_permission(name)`; permissions come from `role_name.permissions` + `user_details.allow_permissions` − `deny_permissions`.
- Relevant modules: `modules/rover/`, `modules/fta/` (proxies to engine `SAM_CONTROL_BASE = http://192.168.2.240:9005`, also env `SAM_CONTROL_BASE` in Backend `.env`), `modules/anode/` (router, service, models), `modules/permissions`, `modules/roles`.

### 3.4 AI engine (`sam_uat`)
- Python 3.11, image `sam_uat-ai-engine` (built from `Dockerfile.ai`, runs `uvicorn control_api:app` on 9000), GPU via compose `deploy.resources.reservations.devices`.
- Libraries seen in the container [Observed]: ultralytics 8.4.218, torch 2.15.0, torchvision 0.29.2, easyocr 1.7.2, minio 7.2.20, psycopg2-binary 2.9.13, redis 8.2.0, opencv-python 5.1.0.95 (+ contrib 4.10.0.84 + headless 5.1.0.95 installed together), paddleocr/paddlepaddle (versions **Unknown**; PaddleOCR 3.x API with PP-OCRv6 models).
- `requirements.txt` is UTF-16 encoded (appears spaced in plain readers).
- Processes: `control_api.py` (FastAPI) spawns `main.py` per source. `main.py` modes: `MODE=stream` (FTA cameras: streamer + consumer per camera via Redis) and `MODE=rover` (batch worker over images).

### 3.4.1 FTA stream flow
`SOURCE_CAMERA_MAP` in `main.py`: `fta1 -> [cam1, cam2, cam3]`, `fta2 -> cam3` ("TESTING" comment). Streamer pulls `rtsp://mediamtx:8554/<cam>` with ffmpeg and pushes frames into Redis stream `cam:<name>`; consumer (`consumer.py`) runs `MultiModelEngine` (`models/multi_model_engine.py`, config `models/multi_model_config.json` or per-camera `models/cam3_models.json`) and writes to table `detections`. Env: `FRAME_STEP=cam3:3`, `OCR_CAMERAS` (default `cam3`), `FULL_RES_CAMERAS` (default `cam3`), `DEDUP_SECONDS` (default 30).

### 3.5 Rover flow (data path)

```mermaid
sequenceDiagram
  participant Op as Operator
  participant FE as Frontend
  participant BE as Backend
  participant ENG as Engine 9005
  participant M as MinIO
  participant L as datapull
  participant DB as PostgreSQL
  Op->>FE: Close (rover row)
  FE->>BE: close rover
  BE->>ENG: POST /trigger-rover-pipeline?section_no&date
  ENG->>M: images for Section_N_date ?
  alt found in MinIO
    ENG-->>BE: success source=minio
  else not in MinIO
    ENG->>L: folder Section_N_date ?
    alt found locally
      ENG-->>BE: success source=local
    else none
      ENG-->>BE: success=false (no data)
    end
  end
  BE-->>FE: closed or on_hold
  ENG->>ENG: spawn main.py MODE=rover
  ENG->>DB: INSERT rover_detections
```

### 3.6 Anode module flow

```mermaid
flowchart TD
  FE[Anode Stream page: Zone checkboxes + Start/Stop] --> BE["Backend /api/anode/..."]
  BE --> API["anode-engine api.py :9006"]
  API --> W1["worker.py zone1 (single)"]
  API --> W2["worker.py zone2 (packet)"]
  W1 --> S["SingleAnodeProcessor: YOLO -> number crop -> PaddleOCR/EasyOCR -> vote"]
  S --> T1[(anode_ocr)]
  W2 --> P["PacketProcessor: track packet (boxlogic) -> stable -> OCR 7 anodes"]
  P --> T2[(anode_packet)]
  P --> FV["final_validation: fill back anodes from recent anode_ocr"]
  T1 --> FV
  FV --> T3[(anode_packets_final)]
  T3 --> UI[Anode Packets page]
  T1 --> UI2[Anode Details page]
```

### 3.7 Networking notes
- Server is on `192.168.2.0/24`, router `192.168.2.1`.
- Pi network is `192.168.0.0/24` (Tenda/rover LAN). The server **cannot route** to it (see 7.4).
- Docker: compose network `sam_uat_sam-network` (bridge, `sam_uat_default` also exists); default `bridge` gateway `172.17.0.1`, where `uat-backend` lives (`172.17.0.4`).
- The anode service is published as `172.17.0.1:9006:9000` so that only containers on the default bridge (the backend) reach it, not the LAN.

---

## 4. Technical reference data

### 4.1 Containers

| Container | Image | Ports (host→container) | Notes |
|---|---|---|---|
| `uat-sam-ai-engine` | `sam_uat-ai-engine` | 9005→9000 | control_api; volumes: logs, models, defect_scripts, .env, custom.config, models.config, main.py, consumer.py, router.py, config, control_api.py, minio_loader.py, datapull |
| `uat-sam-anode-engine` | `sam_uat-ai-engine` (same image) | `172.17.0.1:9006→9000` | new; working_dir `/app/anode_module`; command `uvicorn api:app --host 0.0.0.0 --port 9000` |
| `uat-sam-rover-transfer` | built from `Rover_Data_Transfer/Dockerfile` | 8501→8501 | Streamlit; user `1001:1001`; env `ROVER_LOCAL_DIR=/data/datapull`, `TZ=Asia/Kolkata`, `HOME=/tmp` |
| `uat-backend` | (image name Unknown) | 8001→8001 | no mounts; restart policy unless-stopped |
| `uat-frontend` | `uat-frontend` (previous: `uat-frontend:pre-anode`) | 3010→80 | no compose |
| `uat-sam-redis` | redis:7-alpine | 6380→6379 | |
| `uat-sam-mediamtx` | bluenviron/mediamtx:latest | 8556→8554 (RTSP), 1937→1935, 8088 (HLS), 8089 (WebRTC), 50000/udp, 50001 | engine uses `rtsp://mediamtx:8554/<cam>` inside the network |
| `uat-sam-postgres` | postgres:15-alpine | 5434→5432 | **not the real DB** (db `defect_db`); real DB is `hindalco` at 192.168.2.240:5432 |
| `uat-sam-webrtc-viewer` | | 8005→8000 | |
| `uat-sam-config-watcher` | python:3.11-slim | | syncs mediamtx config |
| `minio-april` | MinIO | 9000 (S3), 9001 (console) | host data: `/home/aiteam/minio/april-data` |
| `anode-inspector` | | | **separate Balco app**, unrelated |
| `sam-mediamtx-h264`, `qv-mediamtx` | | | other projects on the same host |

### 4.2 Environment variables (`sam_uat/.env`) [values redacted]
`GRAPH_CLIENT_ID`, `GRAPH_TENANT_ID`, `GRAPH_SERVICE_USER_EMAIL`, `GRAPH_TEAM_ID`, `GRAPH_CHANNEL_ID`, `GRAPH_OUTLOOK_GROUP_EMAIL` (Teams/Outlook notifications, redacted), `PG_HOST=192.168.2.240`, `PG_PORT=5432`, `PG_USER=postgres`, `PG_PASSWORD=<redacted>`, `PG_DATABASE=hindalco`, `REDIS_HOST=redis`, `REDIS_PORT=6379`, `MINIO_ENDPOINT=192.168.2.240:9000` (changed by assistant), `MINIO_ACCESS_KEY=<redacted>`, `MINIO_SECRET_KEY=<redacted>`, `MINIO_BUCKET=rover`, `MINIO_PREFIX=hindalco` (added), `MINIO_SECURE=False` (changed), `MEDIAMTX_HOST=localhost`, `MEDIAMTX_PORT=8554`.
Backups: `.env.bak_minio` (original, contains secrets, git-ignored via `.gitignore` entry added), `.env.prod`.
Rover transfer portal `.env` (`sam_uat/Rover_Data_Transfer/.env`): includes `PI_IP` (user changed it to `192.168.0.102`; the original script used `192.168.0.105`), Pi user `rpie`, other values **Unknown** (not shown). Pi password is typed in the portal UI, not stored.
Backend `.env`: `SAM_CONTROL_BASE=http://192.168.2.240:9005`; the new anode code reads optional `ANODE_CONTROL_BASE` (default `http://172.17.0.1:9006`).

### 4.3 Database (`hindalco`, 192.168.2.240:5432, user `postgres`)

| Table | Used by | Notes |
|---|---|---|
| `rover_detections` | engine writes rover results | columns [Observed]: `s_no, inspection_id, time_stamp (UTC), section, fw_no, area, location_id, position, view, defect_name, impact, range_val, unit, measurement, severity, defect_confidence, bbox, created_at` |
| `rover_furnace_inspection` | rover data page, master database | 25 rows, last Dec 2025; **nothing copies rover_detections into it** |
| `flue_wall_defect_range_master` | severity thresholds | |
| `rover_initiations` | rover initialisation rows (the portal reads "today's inspections") | exact columns **Unknown**; includes section_no, initiated_at, closed state |
| `detections` | FTA stream detections | |
| `fta_initiations`, `shift_master` | FTA logging, shift lookup | |
| `anode_ocr` | **single anode OCR** | `sn` serial (seq `ocr_results_sn_seq`), `timestamp` timestamp default now, `anode_ocr_number` text, `confidence` real, `image` bytea |
| `anode_packet` | **raw packet OCR** | `sn`, `packet_no` text, `anode_ocr_number` text (JSON list string), `timestamp`, `image` bytea |
| `anode_packets_final` | **final validation output**, shown on Anode Packets page | `sn` (seq `final_anode_packets_sn_seq`), `packet_no` text, `anode_ocr_number` jsonb (list of 7), `timestamp`, `image` bytea, `mapping_info` text |
| `anode_packets` (old, 8 rows from 2025-09-29, array columns) | legacy | not used by the module |
| `anode_packet_log` | | 0 rows |
| `user_details`, `role_name` | RBAC | permissions in `role_name.permissions` |

Row counts after all testing (verified unchanged): `anode_ocr` 7 (last 2026-01-06), `anode_packet` 3 (2026-01-06), `anode_packets_final` 6 (2025-12-29).

Anode permissions: `view_anode_packets`, `edit_anode_packet`, `view_fta_data`. Roles holding them: **View Access** (view_anode_packets, view_fta_data), **Editor** and **Super Admin** (all three). Roles Admin, superadmin, View Only, Area Head and others had none of these.

### 4.4 MinIO / data naming
- Endpoint `192.168.2.240:9000`, bucket `rover`. Engine searches the bucket root and prefix `hindalco/` only: `Section_N_YYYY-MM-DD/...` and `hindalco/Section_N_YYYY-MM-DD/...`. (It does **not** search `rover/rover/...`.)
- Local: `sam_uat/datapull/Section_N_YYYY-MM-DD/` (hyphens). The old script wrote underscores (`Section_14_2026_12_08`), which the engine does not read.
- Images: `.jpg/.jpeg/.png`; must contain `Peephole_N` or `Pit_N` in the name, e.g. `Section_14_FlueWall_1_Peephole_1_lower.jpg`.
- ToF files in a section folder: `Section_N_tof_distances.txt` (lines contain `UART=NNNmm`; older lines like `29 mm` have no UART), `Pit_N_measurements.txt` (13-point widths).
- `rover_parser.parse_inspection_filename` derives `area` (Peephole/Pit), etc.

### 4.5 Key file paths

```
sam_uat/
  .env, .env.bak_minio, .gitignore, .dockerignore
  docker-compose.yml          (backup of pre-anode version: <scratchpad>/orig/docker-compose.yml.pre_anode)
  control_api.py, main.py, consumer.py, router.py, minio_loader.py, rover_parser.py, streamer.py
  models.config, custom.config, config/defect_mapping.json
  models/ (multi_model_config.json, cam3_models.json, peephole_models.json, pit_models.json, anode.pt, section_ocr.py, ocr/easyocr, ocr/paddle)
  defect_scripts/ (singleanodeocr.py, packet.py, boxlogic.py, final_validation.py, besttttttt_5feb_anode.pt, anodepacket.py, verticalcrack.py, ...)  <- originals, untouched
  datapull/                   (local rover data, .transfer_history.json)
  Rover_Data_Transfer/        (transfer.py, Dockerfile, .env)
  anode_module/               (new, see 5.6)
Backend/modules/{rover,fta,anode}/...
Fronted_code/src/pages/{RoverInitialize,AnodeStream,AnodeDetails,AnodePackets}/...
```
Scratchpad (volatile, may be cleared on reboot) with backups of original files: `/tmp/claude-1001/s/530195498377/scratchpad/orig/`.

---

## 5. Component deep-dives

### 5.1 Rover Close flow (implemented, deployed)
- `Backend/modules/rover/service.py` `close_rover_service` calls `http://192.168.2.240:9005/trigger-rover-pipeline?section_no=<n>&date=<YYYY-MM-DD>` (the old constant pointed at `35.200.142.132:9005`, which timed out after 30 s while the handler still returned success). Now the row is closed **only on success**; the response carries `on_hold`; 502 if the engine is down.
- `control_api.py` `/trigger-rover-pipeline`: dedupes a running (section, date), calls `MinioLoader().find_source(section, date)` (order minio → local → None). No data returns `{"success": false, "message": "No data in MinIO or local storage"}`. Otherwise launches `python main.py` with `MODE=rover`, `ROVER_SOURCE`, `ROVER_SECTION`, `ROVER_DATE`.
- `main.py` `rover_batch_worker`: loads images for that section/date/source, gets `tof1_distances`, per image builds a `DetectionConsumer` for the area (peephole/pit config from `models.config`), sets `meta['distance_m']`, calls `process_frame`, tracks incomplete images and logs `INSPECTION INCOMPLETE ...`. `main()` exits when the rover worker finishes (it used to idle forever).
- Frontend: `RoverInitialize.jsx` / `RoverInitializeTable.jsx`: Data Transfer button (opens the portal on port 8501 in a new tab), **On Hold** state persisted in localStorage key `roverOnHold` (per browser only), "closing" state, sonner toasts.

### 5.2 Data Transfer portal (`Rover_Data_Transfer/transfer.py`)
Based on the user's Streamlit script (paramiko SFTP to the Pi). Assistant changes: removed an invisible U+200B at file start; copies to `datapull` first, then MinIO (`rover/hindalco/Section_N_YYYY-MM-DD`); hyphenated dates; Section dropdowns (Pi list; today's inspections from `rover_initiations`); persisted transfer history; **delete from Pi allowed only when both copies verify**; if MinIO is down the status is "Local only". Original script constants: `PI_USER = "rpie"`, `PI_CAPTURE_DIR = "/home/rpie/python_streamer/captures"`, section regex `^Section_\d+$`. The "Selected Section / Files to Transfer" middle box only shows the file count and size of the selected section. The portal has **no login**.

### 5.3 tof1 pixel-to-area conversion (implemented, deployed)
- `minio_loader.py` `tof1_distances(image_paths, source)` parses `UART=NNNmm` from `Section_N_tof_distances.txt`.
- `consumer.py`: constant `HORIZONTAL_FOV_DEG = 115.0`; function

```python
def px_area_to_real_area_m2(area_px, distance_m, image_width_px):
    if distance_m is None or distance_m <= 0.01 or not image_width_px:
        return area_px * 1e-6        # old fallback estimate
    m_per_px = 2 * distance_m * math.tan(math.radians(HORIZONTAL_FOV_DEG) / 2) / image_width_px
    return area_px * (m_per_px ** 2)
```
  The old hard-coded width 3280 was removed. `distance_m` is preserved after `ai_router`.
- Verified on `Section_1_2026-12-09`: 170 of 172 images matched (two used the old `29 mm` format).
- Assumption not verified: HFOV 115° correct and the 480x360 images are the full view, not cropped.
- 13-point widths: the new-format `Pit_N_measurements.txt` files already contain `total = UART + I2C + 90 mm`, so the Pi computes the sum and camera width is **90 mm**. **Not implemented in the engine or UI**. Pit 1 points 1-3 of Section 14 had I2C about 2440 mm (anomaly; cause unknown).

### 5.4 Failed-model handling (implemented, deployed)
- Cause of false rows: model scripts caught their own exceptions and returned "no detections"; the consumer then saved "not found / In range".
- Fix: `defect_scripts/{Peephole_ring,verticalcrack,cokestick,bulge,combined_defects}.py` now `raise` instead of swallowing; `router.py` records `meta['failed_models']`; `consumer.py` skips saving when a model failed and nothing else was found (still saves other found defects but marks the image incomplete); `main.py` logs `INSPECTION INCOMPLETE for N of M images (a model failed; run this section again)`.
- Tested with a simulated OOM on one Pit and one Peephole image: 0 rows saved.

### 5.5 Severity logic (explained, not changed except mapping)
- `measurement` = m² area of the single largest bbox in the image (one number per image). `range_val` is a copy. First mapped defect name looked up in `flue_wall_defect_range_master`; no entry gives **"In range"**.
- Table units: Top Block Melt (m², OK), Long Vertical / Diagonal Crack (m length: mismatch), Bulging / Pinching (mm: mismatch), `cokeStick` / `Steplike_Opening` have no entry.
- `config/defect_mapping.json` got `"vertical_crack": "Long Vertical / Diagonal Crack"` (model outputs `vertical_crack`; file only had `verticalcrack`). `config/` was baked into the image, so it is now a mounted volume in compose. The change is **not live until the engine is recreated** (`docker compose up -d ai-engine`); whether the user did this is **Unknown**.

### 5.6 Anode module (`sam_uat/anode_module/`) [implemented 2026-12-19, deployed]

Files:

| File | Purpose |
|---|---|
| `anode_config.json` | model path, zones, per-flow thresholds |
| `common.py` | config load, IST time (`pytz`), `get_connection()` from `PG_*` env (`/app/.env`), `jpeg()` |
| `anode_reader.py` | **PaddleOCR reader** (added): regex `\d{4}[AB]\d{4}`, min score 0.8, tries 180°-flipped first, then normal |
| `singleanodeocr.py` | user's OCR functions kept; GUI/ROI/video `main()` replaced by `SingleAnodeProcessor`; `db_insert` into `anode_ocr` |
| `boxlogic.py` | `PacketTracker`: `model.track(persist=True, conf=0.8, iou=0.5, classes=[2])` |
| `packet.py` | user's OCR pipeline (`enhance_for_ocr`, `clean_text`, `run_ocr`) + `PacketProcessor`; `save_packet` into `anode_packet` |
| `final_validation.py` | fill back anodes from recent `anode_ocr`; insert into `anode_packets_final` |
| `worker.py` | one process per zone; reads the stream, runs pipelines; writes `logs/<zone>.status.json` |
| `api.py` | FastAPI: `GET /zones`, `POST /start`, `POST /stop` (body `{"zones": [...]}`) |
| `models/besttttttt_5feb_anode.pt` | copy of the user's model; classes `{0: Front_Anode, 1: Back_Anode, 2: Packet, 3: Anode_Number}`, task detect |
| `logs/` | git-ignored |

`anode_config.json` (current):

```json
{
  "model": "models/besttttttt_5feb_anode.pt",
  "zones": {
    "zone1": {"label": "Zone 1", "rtsp_url": "rtsp://mediamtx:8554/cam1", "pipelines": ["single"], "roi": null},
    "zone2": {"label": "Zone 2", "rtsp_url": "rtsp://mediamtx:8554/cam2", "pipelines": ["packet"], "roi": null}
  },
  "single": {"yolo_conf": 0.25, "frame_buffer": 5, "min_valid_frames": 3, "ocr_confidence": 0.5, "anode_gap_sec": 2.5, "duplicate_sec": 60},
  "packet": {"track_conf": 0.8, "track_iou": 0.5, "detect_conf": 0.35, "stability_frames": 8, "movement_tolerance_px": 8, "expected_anodes": 7, "number_match_px": 110, "duplicate_sec": 120},
  "validation": {"reference_window_min": 60}
}
```
Config is re-read on every Start (no restart for URL edits).

Behaviour:
- **Single**: YOLO predict on frame; Front_Anode required; crop = highest-confidence Anode_Number box (fallback centre strip of the front anode) with padding and upscale; OCR via PaddleOCR (`anode_reader.read`), fallback EasyOCR `ocr_with_flip`; buffer up to 5 frames, vote (needs 3 valid frames, confidence ≥ 0.5); insert; duplicate suppression (same number within 60 s skipped; `OCR_FAILED` inserted only if nothing saved in the last 60 s).
- **Packet**: tracker (full frame) → per track id: stability counter (centre movement < 8 px for 8 frames) → second YOLO instance predicts on the frame (conf 0.35) → anodes/numbers **inside the tracked packet box** (added filter) → sort by x, keep 7 → Back_Anode → `"NA"`, front anode → OCR the number box within 110 px horizontally. **Changes vs the user's script**: PaddleOCR first; `format_anode_no` restores the series letter (`535680246` → `5356B0246`); unread positions are retried up to 5 times and merged across views; if the packet leaves view earlier the partial result is saved; same packet under a new track id is skipped (≥2 identical readings within 120 s). A separate YOLO instance is used for predict because calling the same instance after `track` would disturb the tracker.
- `packet_no` = `YY-DDD-NN` (year, day of year, count of packets saved that day + 1) under `LOCK TABLE anode_packet IN EXCLUSIVE MODE`.
- **Final validation** (`finalize_packet`): reference = `anode_ocr` rows with `timestamp` ≤ packet time and within 60 min, not `OCR_FAILED`, **not already used in a saved packet** (this exclusion was added after the second-packet-reuse bug), newest first. Back anodes (`NA`) are filled in order from references not already in the packet; otherwise `MISSING`. `mapping_info` e.g. `filled_1_values: back_anode1=ref[0]`. Stored as a list of 7 (front reading, `UNREAD`, filled value, or `MISSING`).
- Timestamps are written as naive **IST** (`Asia/Kolkata`). Note `rover_detections.time_stamp` is UTC.

Compose service added (`docker-compose.yml`, before `rover-transfer`):

```yaml
  anode-engine:
    image: sam_uat-ai-engine
    container_name: uat-sam-anode-engine
    working_dir: /app/anode_module
    command: ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "9000"]
    env_file: [.env]
    environment: [PYTHONUNBUFFERED=1]
    volumes:
      - ./anode_module:/app/anode_module
      - ./models/ocr:/app/models/ocr:ro
      - ./.env:/app/.env:ro
    ports: ["172.17.0.1:9006:9000"]
    deploy: {resources: {reservations: {devices: [{driver: nvidia, count: all, capabilities: [gpu]}]}}}
    restart: unless-stopped
    networks: [sam-network]
```

Backend endpoints added (`Backend/modules/anode/{router,service,models}.py`, plain `def` handlers so a slow stop does not block):

| Endpoint | Permission | Proxies to |
|---|---|---|
| `GET /api/anode/detection/zones` | `view_anode_packets` | `GET /zones` |
| `POST /api/anode/start-detection` body `{"zones":["zone1","zone2"]}` | `edit_anode_packet` | `POST /start` |
| `POST /api/anode/stop-detection` body `{"zones":[...]}` | `edit_anode_packet` | `POST /stop` |

`call_anode_engine` uses `requests` (timeout 75 s) and returns 502 on failure. Base URL `ANODE_CONTROL_BASE` default `http://172.17.0.1:9006`. Frontend `AnodeDetectionControl.jsx` polls zones every 3 s via axios, shows 403 and unreachable messages, checkboxes per zone, Start/Stop buttons act on the checked zones.

---

## 6. Chronological development history

| Date (2026) | Phase | What happened | Outcome |
|---|---|---|---|
| 12-07 | MinIO setup | Found `MINIO_ENDPOINT` old; 9001 is console, S3 is 9000. Set `MINIO_ENDPOINT=192.168.2.240:9000`, `MINIO_SECURE=False`; creds, bucket, PG tested | Done. Noted engine only reads folders with today's UTC date (later replaced by explicit section/date) |
| 12-07 | Close trigger | Root cause: backend called old IP `35.200.142.132:9005` (timeout, success returned anyway). Fixed to `192.168.2.240:9005` | Deployed later with the rest |
| 12-08 | Transfer portal | Recommended: Data Transfer button + upload to MinIO; implemented portal changes, engine data checks (MinIO → local → on hold), backend close handling, frontend button/On Hold, compose `rover-transfer`, `datapull` | Deployed 12-08 ~13:00 UTC. Real Pi untested |
| 12-09 | Pi unreachable | Root cause: server has no route to `192.168.0.x` | Unresolved (needs router route or second NIC) |
| 12-10 | tof1 | Implemented `UART` distance per image into area conversion; 13-point format analysed | tof1 done; 13-point widths not built |
| 12-10 | Rover test | Section 14 closed with no data → On Hold (expected); then GPU OOM (ComfyUI used 55.7 GB) | Led to failed-model fix |
| 12-11 | Failed-model fix | Scripts raise; consumer skips; incomplete logging | Deployed; test OK |
| 12-11 | Folder depth issue | Data at `rover/rover/Section_14_...` not found | User moved it; run succeeded (80 images, 80 rows) |
| 12-11 | Tables and severity | Results live in `rover_detections` (not the rover page table); measurement/severity explained; `vertical_crack` mapping added | Mapping change needs engine recreate |
| 12-19 | Anode question | Concluded anode OCR was **not integrated** in the engine | |
| 12-19 | Anode module | Built isolated module + service; tests on stored DB images; found EasyOCR fails on upside-down stamped numbers; added PaddleOCR; Start/Stop UI; frontend deployed | Done; live stream untested |
| 12-19 | Old URLs + RBAC | Zones point to `cam1`/`cam2`; backend proxy endpoints with permissions; port 9006 limited to docker bridge; backend + frontend redeployed | Done |
| 12-19 | Table check | Rolled-back insert test on real tables; found second packet reusing a single reading; fixed in `final_validation.py` | Fix applied (no restart needed; workers load fresh on Start) |

---

## 7. Troubleshooting and error log

### 7.1 Close did not start inspection
- **Observed**: clicking Close did nothing in the engine.
- **Root cause (confirmed)**: `SAM_AI_TRIGGER_URL` in `Backend/modules/rover/service.py` pointed to `http://35.200.142.132:9005/...`; 30 s timeout but success still returned.
- **Fix**: new IP; success only on engine success. **Verified** later by real Close clicks (engine logs `Rover pipeline triggered`). **Status**: fixed.

### 7.2 "No rover data" repeatedly (sections 14 vs 8)
- Logs: `WARNING - No rover data for section=14 date=2026-12-10` and later 12-11.
- **Cause (confirmed)**: the user closed rows for Section 14 while the test data was Section 8 or the date folder differed (also `Section_14_2026_12_08` underscore format). Not an error; On Hold by design.
- A second variant: **the folder was uploaded one level too deep** (`rover/rover/Section_14_2026-12-11`, 128 files). Engine searches only bucket root and `hindalco/`. Offered: move folder, or extend engine search to `rover/`. User moved it (inferred from next log showing `source: minio`). Not changed in code.
- Also: Close clicks from `192.168.2.112` explained the "unexpected" trigger logs (Close or On Hold clicks print the data-check lines).

### 7.3 CUDA out of memory (rover run 12-10)
- Errors: `CUDA error: out of memory ... cuDevicePrimaryCtxRetain`.
- **Cause (confirmed)**: GPU (97 GB) nearly full; ComfyUI from `Ram_UI` (PID 2292419) held 55.7 GB. The assistant did **not** touch that process.
- Consequence: 80 false "not found" rows saved (`s_no` 3485-3564, section 14, 10 Dec 14:15:44-14:20:41 UTC).
- **Fix**: see 5.4 (code). Rerun later succeeded (about 20 GB free). **Open**: false rows still in DB (deletion NOT approved).

### 7.4 Server cannot reach the Pi (portal in container)
- Symptom: laptop shows Pi online; containers on server cannot connect.
- **Root cause (confirmed)**: the server (`192.168.2.0/24`) has no route to `192.168.0.x`; ping 100 % loss and SSH fails from the host itself; containers use the host path. Not a Docker problem.
- Failed/incorrect step: the assistant's first diagnostic mangled the IP due to its own parsing (re-run with `192.168.0.102`).
- Options given: static route on router `192.168.2.1`, second NIC on the Pi network, or run the portal on the laptop (then local `datapull` on the server is not written). **Status: unresolved / user decision unknown.**

### 7.5 Wrong claim about where results appear
- The assistant said defects would show on the rover page; wrong. Engine writes `rover_detections`; page reads `rover_furnace_inspection`. Corrected. **Open**: no sync.

### 7.6 All severities "In range"
- **Cause (confirmed)**: defect names (`Steplike_Opening`, `cokeStick`, `bulge`) have no row in `flue_wall_defect_range_master`; thresholds for cracks (length m) and bulges (mm) are compared to area (m²). `vertical_crack` also failed because the mapping file spelled `verticalcrack`.
- **Fix done**: mapping entry. **Not done**: per-defect measurement (crack length, bulge depth), thresholds for `cokeStick`/`Steplike_Opening`. Awaiting user input.

### 7.7 Misc
- Alerts show `Max 0.3%` for 30 % (display bug, unfixed).
- `transfer.py` had an invisible leading U+200B that prevented execution (removed).
- `uat-backend` has no mounts: remember `docker cp` + restart.
- Anode OCR: EasyOCR returned nothing for upside-down stamped numbers. `packet.py` never rotated crops. Verified crops are upside down (e.g. `4213B0046`). PaddleOCR reads them (`4213B0045` 0.98, `4213B0046` 1.00 once flipped). Some crops stay unreadable (faint). Resolved by adding `anode_reader.py`.
- Anode test script errors (my own): `None` image bytes in some rows (filtered), `role_permissions` table does not exist (permissions are in `role_name.permissions`).
- **Reuse bug (found by table check)**: a second packet re-used the previous single reading as its back anode. Fixed by excluding numbers already in saved packets. Verified with a rolled-back test: second packet shows `MISSING`.
- `docker compose` warns the `version:` key is obsolete (harmless).

---

## 8. Decision log

| Decision | Context | Alternatives | Reason | Status |
|---|---|---|---|---|
| MinIO endpoint `:9000` | 9001 is console | keep 9001 | S3 API is 9000 | final |
| Data Transfer = button opening portal tab | Integrate Streamlit | iframe, rebuild as backend API, auto-sync service | smallest effort; portal has no login | tentative; works only if server reaches the Pi |
| Save to local first then MinIO; delete on Pi only if both verified | user requirement | MinIO only | resilience if MinIO down | final |
| Close: MinIO → local → On Hold; row closes only on success | user spec | keep returning success | correctness | final |
| On Hold stored in browser localStorage | quick | store in DB | simplicity | tentative (per-browser limitation) |
| tof1 `UART` distance with HFOV 115° | user spec | guessed width | known distance | final but HFOV/crop unverified |
| 13-point width computed by Pi (UART + I2C + 90 mm) | data format | compute in engine | already in files | not wired into UI |
| Failed model must not save "no defect" | GPU OOM false rows | save anyway | data integrity | final |
| Anode module as separate folder + separate container (9006) | "dont affect anything else" | add routes to `control_api.py`/`main.py` | no change/restart of the engine | final |
| Zone 1 = single OCR, Zone 2 = packet OCR (config-changeable) | user said zones with separate streams; final validation compares both | each zone runs both | most natural reading | **assumption**, user did not object |
| Use existing tables (`anode_ocr`, `anode_packet`, `anode_packets_final`) | schemas already fit scripts and UI | create new tables | UI already reads them | final |
| PaddleOCR first, EasyOCR fallback | EasyOCR fails on test crops | tune EasyOCR | measured better | final for now |
| Backend proxy with RBAC; port bound to `172.17.0.1` | user asked RBAC | LAN-open port with no auth | auth via existing JWT/permissions | final |
| Permissions reuse `view_anode_packets` / `edit_anode_packet` | no DB change wanted | create new permissions | no DB migration | tentative (Admin role has none) |
| `anode_ocr` has no zone/packet link | existing schema | add columns | not changed | tentative limitation |

---

## 9. Current project status

### Completed (evidence in conversation)
- MinIO endpoint fixed; credentials/bucket/PG tested.
- Close → engine trigger with data check (MinIO → local → On Hold); live clicks observed.
- Data Transfer portal containerised and deployed; fake Pi/MinIO tests passed; **real Pi not tested**.
- Frontend: Data Transfer button, On Hold, toasts (deployed).
- tof1 distance conversion (deployed; 170/172 test match; full run 80/80 distances).
- Failed-model handling (tested with simulated OOM).
- Successful rover run for Section 14: 80 images, 80 rows, no errors (3/48 peephole, 32/32 pit with defects, all "Small").
- `vertical_crack` mapping in file (live status unknown).
- Anode module built and deployed (`uat-sam-anode-engine`); packet detection test (1 packet, 4 front, 3 back, 4 number boxes on stored images); OCR reads some numbers; DB insert/read verified with rollback; start/stop lifecycle verified with a non-existent stream; frontend and backend endpoints deployed; unauthenticated access refused (403); port 9006 unreachable from the LAN address; backend reaches the service.
- Final-validation reuse bug fixed and re-tested (rollback).

### In progress / awaiting user
- Anode zone streams: `cam1` source currently down (MediaMTX 404); `cam2` is live (1920x1080). Real-stream operation not yet run.

### Pending
- Pi network route (7.4).
- Delete 80 false rows (`s_no` 3485-3564) with CSV backup (not approved).
- Crack severity by length; thresholds for `cokeStick`/`Steplike_Opening`.
- Show rover results on rover page (table mismatch) / 13-point widths display.
- Fix confidence percent display.
- Engine recreate to apply `defect_mapping.json` if not already done.
- Add anode permissions to the Admin role if wanted.
- Zone column in `anode_ocr`/packet link, if both zones ever read singles.

### Known issues
- Unclear packet video: two front anodes unreadable (user acknowledged; stored as `UNREAD`).
- Stored `anode_packets_final` rows (e.g. `5356B0246...`) do not match the numbers visible in their images (`4213B00xx`); looks like test data. Contradiction: see section 13.
- No auth on portal (8501) and on engine 9005.
- Shared GPU (ComfyUI heavy user).
- Anode back-anode filling uses reading order only.
- Existing results are not recalculated after tof1/mapping changes.
- Rover page: an incomplete run still shows Closed.

---

## 10. Working context: how the user works

- Terse, informal messages with typos; expects the assistant to infer intent. Pastes logs and screenshots for diagnosis.
- Stored memory: **"Concise answers: bug fixes and answers in 5-6 lines max"** (`/home/aiteam/.claude-akarshi/projects/-home-aiteam-ai-team/memory/concise-answers.md`). The user also said "first tell root cause, then we will do anything" for the Pi problem: explain before acting.
- Wants working, deployed results and tested behaviour; wants separate modules that do not disturb existing flows.
- Environment: Ubuntu server `aimachine` (conda envs shown `(house_plan) (base)`), Docker + compose, VS Code, GPU server shared with other teams' projects (Ram_UI/ComfyUI, QuikVision, Balco anode-inspector).
- Deploy conventions: engine via compose with bind mounts; backend by `docker cp` + restart; frontend by `docker build` + `docker run`.
- Windows paths in the user's anode scripts (`D:\Neha_Projects\Anode\...`) show that the OCR scripts were developed on a Windows machine with local PostgreSQL on port 5433 (`anode_packets_db`) [User scripts]; the module uses the server DB instead.

---

## 11. Command and configuration reference

```bash
# Engine: apply compose/code changes
cd /home/aiteam/ai_team/Juned/Hindalco_UAT_17nov/sam_uat
docker compose up -d ai-engine
docker compose up -d --build rover-transfer
docker compose up -d --no-deps anode-engine

# Logs
docker logs -f --since 1m uat-sam-ai-engine
docker logs -f uat-sam-anode-engine
tail -f /home/aiteam/ai_team/Juned/Hindalco_UAT_17nov/sam_uat/anode_module/logs/zone1.log

# Backend deploy
cd /home/aiteam/ai_team/Juned/Hindalco_UAT_17nov/Backend
docker cp modules/anode/router.py uat-backend:/app/modules/anode/router.py   # also service.py, models.py
docker restart uat-backend

# Frontend deploy
cd /home/aiteam/ai_team/Juned/Hindalco_UAT_17nov/Fronted_code
docker build -t uat-frontend . && docker rm -f uat-frontend && docker run -d --name uat-frontend --restart unless-stopped -p 3010:80 uat-frontend

# Rover trigger by hand (engine)
curl -X POST "http://192.168.2.240:9005/trigger-rover-pipeline?section_no=8&date=2026-12-11"

# See rover results
# SELECT s_no, time_stamp, area, fw_no, location_id, view, defect_name, impact, measurement, severity
# FROM rover_detections WHERE section = 14 AND time_stamp >= '2026-12-11' ORDER BY s_no;

# Anode service (from the server; the LAN address is closed on purpose)
curl -s http://172.17.0.1:9006/zones
curl -s -XPOST http://172.17.0.1:9006/start -H 'Content-Type: application/json' -d '{"zones":["zone2"]}'
curl -s -XPOST http://172.17.0.1:9006/stop  -H 'Content-Type: application/json' -d '{"zones":["zone2"]}'

# Check a camera stream in the network
docker exec uat-sam-anode-engine timeout 8 ffprobe -v error -rtsp_transport tcp -select_streams v:0 -show_entries stream=width,height -of csv=p=0 rtsp://mediamtx:8554/cam2

# GPU
nvidia-smi --query-gpu=memory.used,memory.total --format=csv

# MinIO bucket listing from a throwaway container
docker run --rm --env-file .env --entrypoint python sam_uat-ai-engine -c '...'   # uses MINIO_* env
```

Rollback helpers: `uat-frontend:pre-anode` image; originals under `/tmp/claude-1001/s/530195498377/scratchpad/orig/` (volatile); `.env.bak_minio`.

Mermaid-free table of anode API contract:

```text
GET  /zones  -> {"zones":[{"id","label","pipelines","configured","running","state","message"}]}
POST /start  {"zones":["zone1"]} -> {"results":{"zone1":{"ok":true,"message":"Started"}}}
POST /stop   {"zones":["zone1"]} -> {"results":{"zone1":{"ok":true,"message":"Stopped"}}}
state values: stopped | loading | connecting | running | no_stream | error
```

---

## 12. INSTRUCTIONS FOR THE NEXT AI

1. Treat this document as the primary history. Re-read sections 5, 7, 8 and 9 before proposing anything.
2. Understand the architecture first: engine (9005), anode service (9006, bridge only), Backend (8001, the only authenticated gateway), frontend (3010), transfer portal (8501), MinIO (9000/9001), real DB `hindalco` on 192.168.2.240:5432 (not the `uat-sam-postgres` container).
3. Do not rebuild what exists: Close flow, MinIO/local fallback, transfer portal, tof1 conversion, failed-model handling, anode module, RBAC proxy.
4. Do not assume pending items are done (Pi route, false-row deletion, crack-length severity, 13-point display, engine recreate for mapping, live anode run).
5. Separate confirmed facts from suggestions. Items marked "assumption" or "tentative" (Zone 1 = single, Zone 2 = packet; permission reuse) can be changed with the user's input.
6. Keep existing decisions unless there is a valid reason (isolated anode container, existing tables, RBAC via backend).
7. Ask for missing material instead of inventing it: Pi network layout, tof2 / camera width details, the `rover_initiations` schema, the `Rover_Data_Transfer/.env`, defect thresholds, real anode video.
8. Check section 7 before debugging: wrong-section closes, folder depth in MinIO, GPU contention (ComfyUI), Pi routing, `docker cp` backend deploys, UTC vs IST.
9. When implementing: give complete, runnable code; state exactly which files change; back up originals; match existing line endings (CRLF in some files); test in throwaway containers and use rolled-back DB transactions when touching real tables.
10. Confirm before deleting data or restarting shared services (the GPU is shared; the engine restart interrupts running detections). Never print secrets.
11. Keep answers short (5-6 lines for bug fixes) unless a larger deliverable is requested; explain root cause before acting when the user asks.
12. Update this document as work progresses.

---

## 13. Completeness audit

**Topics covered**: MinIO setup; Close/trigger; transfer portal; rover data checks; tof1; failed-model safeguards; GPU contention; severity logic; table map; mapping fix; anode integration audit; anode module (single, packet, tracking, validation); UI controls; RBAC proxy; table maintenance check.

**Historical information not fully accessible**
- Tool outputs were truncated in the transcript text; exact outputs of some commands (full `docker ps`, full diff checks, complete test scripts) are summarised from the assistant's replies.
- The exact content of several user-edited files (`transfer.py` after edits, `RoverInitialize*.jsx`, `minio_loader.py`) was read in the session but is not reproduced here. **Read the files in the repo.**

**Missing technical information**
- Pi side: network layout, tof2 meaning, how images and `*_tof_distances.txt` are produced; `Rover_Data_Transfer/.env` full contents.
- Exact schema of `rover_initiations`, `flue_wall_defect_range_master` thresholds, `shift_master`.
- PaddleOCR/paddlepaddle versions; Backend image name; Backend `requirements.txt` contents.
- Whether the engine was recreated after the mapping change.
- RTSP sources behind `cam1` (offline) and `cam2` (live): which physical camera views anodes.

**Contradictions needing clarification**
- The stored `anode_packets_final` rows list numbers (`5356B02xx`) different from the numbers visible in their stored images (`4213B00xx`); either the old rows are dummy data or the images were swapped.
- The user's anode scripts expect a dict-style packet record (`front_anodeN` / `back_anodeN`) in `final_validation.py`, while `anode_packets_final` and the UI hold a list of 7; the module follows the list format.
- Pi IP: original script `192.168.0.105`, later user-set `192.168.0.102`.
- "Old URLs only" was interpreted as `cam1`/`cam2` (the existing Anode Stream feeds); the user did not explicitly confirm.
- `rover_detections` (written) vs `rover_furnace_inspection` (displayed): data flow gap still open.

**Where more source files are needed**: Pi capture scripts; `Rover_Data_Transfer/.env`; the Backend rover router; real anode camera footage; the defect range master table; confirmation of which zone sees singles vs packets.
