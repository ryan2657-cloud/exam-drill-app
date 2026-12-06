@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [오류] Node.js가 설치되어 있지 않습니다. Node.js를 설치한 뒤 다시 실행해 주세요.
  pause
  exit /b 1
)

echo 앱을 시작하는 중입니다. 잠시 후 기본 브라우저가 자동으로 열립니다...
node scripts\serve.mjs
if errorlevel 1 (
  echo.
  echo [오류] 앱 실행 중 문제가 발생했습니다.
  pause
)
