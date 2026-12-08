@echo off
title Kidney & Blood Bank System - Launcher

cd /d "f:\data project"
start "1. PostgreSQL 16 Database" cmd /k "start_database.bat"

timeout /t 3 /nobreak >nul

cd /d "f:\data project\backend"
start "2. FastAPI Backend" cmd /k "pip install -r requirements.txt && uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

cd /d "f:\data project\frontend"
start "3. React Vite Frontend" cmd /k "npm install && npm run dev"
