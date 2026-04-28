@echo off
title Internship & Placement Tracking System - Setup
echo ============================================================
echo   Internship and Placement Tracking System
echo   Setting up the application...
echo ============================================================
echo.

echo [1/4] Installing backend dependencies...
cd /d "%~dp0backend"
call npm install
if errorlevel 1 (echo ERROR: Backend install failed! & pause & exit /b 1)
echo Backend dependencies installed!
echo.

echo [2/4] Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install
if errorlevel 1 (echo ERROR: Frontend install failed! & pause & exit /b 1)
echo Frontend dependencies installed!
echo.

echo [3/4] Setting up database and seeding data...
cd /d "%~dp0backend"
call node seeders/seed.js
if errorlevel 1 (echo ERROR: Seeding failed! & pause & exit /b 1)
echo.

echo [4/4] Setup complete!
echo.
echo ============================================================
echo   RUN THE APP:
echo   Start Backend:  cd backend  then  npm start
echo   Start Frontend: cd frontend  then  npm run dev
echo   Open Browser:   http://localhost:5173
echo.
echo   LOGIN CREDENTIALS:
echo   Admin:   admin@college.edu     / admin123
echo   Student: rahul@student.edu     / student123
echo   Company: hr@techcorp.com       / company123
echo ============================================================
pause
