@echo off
chcp 65001 >nul
cls
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║           AI SYSTEM LOG CLEANUP TOOL                ║
echo ╚══════════════════════════════════════════════════════╝
echo.
echo [1/3] Activating conda environment...
call conda activate paddletry
if errorlevel 1 (
    echo ERROR: conda environment "paddletry" not found!
    pause
    exit /b 1
)

echo.
echo [2/3] RUNNING LOG CLEANUP NOW...
python log_manager.py
echo.
echo CLEANUP COMPLETED!

:: === AUTO SCHEDULE DAILY AT 2:00 AM (ONLY IF NOT ALREADY SCHEDULED) ===
echo.
echo [3/3] Installing daily schedule (2:00 AM every day)...
schtasks /query /tn "AI_Log_Cleanup" >nul 2>&1
if errorlevel 1 (
    echo    → Creating scheduled task...
    schtasks /create /tn "AI_Log_Cleanup" /tr "\"%~f0\"" /sc daily /st 02:00 /ru "SYSTEM" /f >nul
    if errorlevel 1 (
        echo    FAILED to create task (run as Administrator once)
    ) else (
        echo    SUCCESS! Task scheduled: Every day at 2:00 AM
    )
) else (
    echo    Already scheduled → no action needed
)

echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║     DOUBLE-CLICK ANYTIME = INSTANT CLEANUP           ║
echo ║     RUNS AUTOMATICALLY EVERY DAY AT 2:00 AM          ║
echo ╚══════════════════════════════════════════════════════╝
echo.
pause