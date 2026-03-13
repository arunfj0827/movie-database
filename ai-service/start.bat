@echo off
echo ============================================
echo  MOVIEBASE AI Scene Analysis Service Setup
echo ============================================
echo.

:: Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found. Install from https://python.org
    pause
    exit /b 1
)

:: Create venv if needed
if not exist "venv\" (
    echo [1/4] Creating virtual environment...
    python -m venv venv
)

:: Activate venv
echo [2/4] Activating virtual environment...
call venv\Scripts\activate.bat

:: Install deps
echo [3/4] Installing dependencies...
pip install -r requirements.txt -q

:: Copy .env if not present
if not exist ".env" (
    echo [4/4] Creating .env from template...
    copy .env.example .env
    echo.
    echo  !! IMPORTANT: Edit .env and set your GEMINI_API_KEY !!
    echo  Get a free key at: https://aistudio.google.com/app/apikey
    echo.
    pause
)

echo [4/4] Starting server on http://localhost:8000 ...
echo.
uvicorn main:app --reload --port 8000
