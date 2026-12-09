@echo off
echo Starting OORUM BLOOD Backend API on http://127.0.0.1:8000
<<<<<<< HEAD
cd backend
=======
cd "%~dp0OORUM BLOOD\backend"
>>>>>>> c30cab1aee1cd92718dc07254938dc840be792d3
if exist .venv\Scripts\python.exe (
    .venv\Scripts\python.exe run.py
) else (
    python run.py
)
pause
