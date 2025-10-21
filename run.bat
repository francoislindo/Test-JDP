@echo off
REM Math Problem Solver - Quick Start Script for Windows

echo Math Problem Solver - Starting...
echo.

REM Check if .env file exists
if not exist .env (
    echo Error: .env file not found!
    echo Please create a .env file from .env.example and add your ANTHROPIC_API_KEY
    echo.
    echo Run: copy .env.example .env
    echo Then edit .env and add your API key
    pause
    exit /b 1
)

REM Check if virtual environment exists
if not exist venv (
    echo Virtual environment not found. Creating one...
    python -m venv venv
    echo Virtual environment created.
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install/upgrade dependencies
echo Installing dependencies...
pip install -q -r requirements.txt

echo.
echo Starting Flask server...
echo Open your browser to: http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.

REM Run the app
python app.py
