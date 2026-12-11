
@echo off
title OORUM BLOOD Backend

echo ====================================
echo       OORUM BLOOD BACKEND
echo ====================================

cd /d "%~dp0OORUM BLOOD\backend"

if exist .venv\Scripts\python.exe (
    .venv\Scripts\python.exe run.py
) else if exist venv\Scripts\python.exe (
    venv\Scripts\python.exe run.py
) else (
    python run.py
)

pause
