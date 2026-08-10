@echo off
title Journey Intelligence Launcher
echo ========================================================
echo   Starting Journey Intelligence Local Servers...
echo ========================================================
echo.

set "ROOT_DIR=%~dp0"

:: Detect Python executable (prefer Anaconda if installed to match CnxMarketplace1 launcher)
set "PY_CMD=python"
if exist "%USERPROFILE%\AppData\Local\anaconda3\python.exe" (
    set "PY_CMD=%USERPROFILE%\AppData\Local\anaconda3\python.exe"
) else if exist "%ProgramData%\anaconda3\python.exe" (
    set "PY_CMD=%ProgramData%\anaconda3\python.exe"
) else if exist "C:\anaconda3\python.exe" (
    set "PY_CMD=C:\anaconda3\python.exe"
)

echo [1/2] Launching FastAPI Backend (Port 8000)...
start "Journey Intelligence - Backend (FastAPI)" cmd /k "cd /d %ROOT_DIR%apps\api && %PY_CMD% -m uvicorn main:app --port 8000 --reload"

echo [2/2] Launching Vite Frontend (Port 3000)...
start "Journey Intelligence - Frontend (Vite)" cmd /k "cd /d %ROOT_DIR%apps\web && node ../../node_modules/vite/bin/vite.js"

echo.
echo ========================================================
echo   Both servers launched in separate command windows!
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:8000
echo ========================================================
echo.
pause
