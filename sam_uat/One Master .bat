@echo off
echo Starting FULL SYSTEM + VIEWER...
start "" "start_full_ai_system.bat"
timeout /t 15 >nul
start "" "start_mediamtx_and_viewer.bat"