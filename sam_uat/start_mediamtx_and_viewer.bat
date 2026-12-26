@echo off
chcp 65001 >nul
cls
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║           WEBRTC LIVE VIEWER — AUTO OPEN & CLOSE     ║
echo ╚══════════════════════════════════════════════════════╝
echo.

:: === YOUR PC IP (CHANGE ONLY IF NEEDED) ===
set "MY_IP=192.168.2.113"

:: === ACTIVATE CONDA ===
call conda activate paddletry
if errorlevel 1 (
    echo ERROR: conda environment "paddletry" not found!
    pause
    exit /b 1
)

:: === START MEDIAMTX ===
echo [1/3] Starting MediaMTX...
if not exist "mediamtx_v1.15.4_windows_amd64\mediamtx.exe" (
    echo ERROR: mediamtx_v1.15.4_windows_amd64\mediamtx.exe NOT FOUND!
    pause
    exit /b 1
)
start "MediaMTX" cmd /k "mediamtx_v1.15.4_windows_amd64\mediamtx.exe mediamtx_v1.15.4_windows_amd64\mediamtx.yml"

:: === WAIT FOR MEDIAMTX TO START ===
echo.
echo [2/3] Waiting 8 seconds for MediaMTX...
timeout /t 8 >nul

:: === START UVICORN + AUTO OPEN CHROME + AUTO STOP ON CLOSE ===
echo [3/3] Starting WebRTC Viewer + Opening Chrome...
echo     → http://%MY_IP%:8000
echo     Close Chrome tab to STOP everything

:: This magic line: starts uvicorn + opens Chrome + waits + kills all when Chrome closes
start "" chrome.exe --new-window "http://%MY_IP%:8000" --window-position=0,0 --window-size=1200,800
uvicorn webrtc_viewer:app --host 0.0.0.0 --port 8000

:: === WHEN YOU CLOSE CHROME → THIS RUNS ===
echo.
echo Chrome tab closed → Shutting down MediaMTX + uvicorn...
taskkill /FI "WindowTitle eq MediaMTX*" /F /T >nul 2>&1
echo.
echo ALL STOPPED. Double-click again to restart!
echo.
pause