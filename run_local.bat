@echo off
title Aegis Addiction Calculator - Local Startup
echo ====================================================================
echo               AEGIS ADDICTION CALCULATOR STARTUP
echo ====================================================================
echo.
echo This script will verify your local setup, generate the ML model,
echo and start the local development server.
echo.

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in system PATH.
    echo Please install Node.js from https://nodejs.org/ to run the frontend.
    pause
    exit /b 1
)

:: Check for Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in system PATH.
    echo Please install Python 3.9+ to run the ML training pipeline.
    pause
    exit /b 1
)

echo [1/3] Training Machine Learning Models...
python ml_model/train.py
if %errorlevel% neq 0 (
    echo [WARNING] Model training failed. Proceeding with pre-calculated fallback models.
) else (
    echo [SUCCESS] Models successfully trained and serialized.
)
echo.

echo [2/3] Installing Frontend Dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)
echo.

echo [3/3] Starting React Development Server...
echo The application will open automatically at http://localhost:3000
echo.
echo [INFO] Running in client-side ML mode (Privacy-First).
echo.
npm run dev
