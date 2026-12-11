
@echo off
title OORUM BLOOD Frontend

echo ====================================
echo       OORUM BLOOD FRONTEND
echo ====================================

cd /d "%~dp0frontend"

if not exist node_modules (
    echo Installing frontend dependencies...
    npm install
)

npm run dev

pause
