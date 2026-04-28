@echo off
set "PATH=%PATH%;C:\Program Files\nodejs;C:\Program Files (x86)\nodejs;%APPDATA%\npm"
title Internship Placement System - Starting...
echo Starting Internship and Placement Tracking System...
echo.

start "Backend Server" cmd /k ""%~dp0start_backend.bat""
timeout /t 3 /nobreak >nul
start "Frontend Dev Server" cmd /k ""%~dp0start_frontend.bat""
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo Both servers started! Opening browser...
echo.
