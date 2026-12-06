@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [오류] Node.js가 설치되어 있지 않거나 PATH에 등록되지 않았습니다.
  echo https://nodejs.org 에서 Node.js를 설치한 뒤 다시 실행해 주세요.
  pause
  exit /b 1
)

echo 로컬 서버를 시작하고 기본 브라우저에서 앱을 엽니다...
node "%~dp0scripts\serve.mjs" --open
if errorlevel 1 (
  echo [오류] 앱 서버 실행 중 문제가 발생했습니다.
  pause
)
