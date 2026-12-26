@echo off
chcp 65001 >nul
cls
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║      FULL AI DETECTION SYSTEM (NO VIEWER)            ║
echo ╚══════════════════════════════════════════════════════╝
echo.

:: Activate conda
call conda activate paddletry
if errorlevel 1 (
    echo ERROR: conda environment "paddletry" not activated!
    pause
    exit /b 1
)

:: Start Redis only
echo [1/3] Starting Redis Server...
if not exist "redis-server.exe" (
    echo ERROR: redis-server.exe NOT FOUND!
    pause
    exit /b 1
)
start "Redis" cmd /k "redis-server.exe --save 60 1 --loglevel warning"

:: Wait
echo.
echo Waiting 8 seconds for Redis...
timeout /t 8 >nul

:: Start AI Engine
echo [2/3] Starting AI Engine (Streamers + Consumers + Detection)...
start "AI Engine" cmd /k "python main.py"

:: Success
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║           AI DETECTION SYSTEM RUNNING!               ║
echo ╚══════════════════════════════════════════════════════╝
echo.
echo    Redis     : Running
echo    AI Engine  : Detecting + Sending Alerts
echo.
echo    IMPORTANT: MediaMTX is NOT started here
echo    → Run your viewer bat to start MediaMTX + live view
echo.
echo    Browser → http://192.168.2.113:8000
echo.
pause