@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Please install Node.js and try again.
  pause
  exit /b 1
)

node scripts\bundle-copy.mjs full %*
set "EXIT_CODE=%ERRORLEVEL%"
echo.
echo %* | findstr /i /c:"--no-pause" >nul
if errorlevel 1 pause
exit /b %EXIT_CODE%
