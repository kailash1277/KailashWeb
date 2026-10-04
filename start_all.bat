@echo off
echo ========================================================
echo Starting OORUM BLOOD (Backend + Frontend)
echo ========================================================
echo Starting Backend in a new window...
start "OORUM BLOOD Backend" cmd /k "call "%~dp0start_backend.bat""
timeout /t 3 /nobreak >nul
echo Starting Frontend in a new window...
start "OORUM BLOOD Frontend" cmd /k "call "%~dp0start_frontend.bat""
echo.
echo Both servers are launching:
echo   - Backend API:  http://127.0.0.1:8000
echo   - Frontend Web: http://localhost:5173
echo ========================================================
