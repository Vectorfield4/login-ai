@echo off
setlocal EnableExtensions

cd /d "%~dp0"

where git >nul 2>&1
if errorlevel 1 (
  echo [build-docker] git is not available in PATH.
  exit /b 1
)

where docker >nul 2>&1
if errorlevel 1 (
  echo [build-docker] Docker CLI is not available in PATH. Start Docker Desktop first.
  exit /b 1
)

for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%b"
if not defined BRANCH (
  echo [build-docker] Could not determine the current git branch.
  exit /b 1
)
if /i "%BRANCH%"=="HEAD" (
  echo [build-docker] HEAD is detached. Check out a branch before building.
  exit /b 1
)

set "TAG=%BRANCH%"
set "TAG=%TAG:/=-%"
set "TAG=%TAG::=-%"
set "TAG=%TAG: =-%"
set "TAG=%TAG:@=-%"
set "TAG=%TAG:#=-%"

echo [build-docker] Branch: %BRANCH%
echo [build-docker] Image:  login-ai:%TAG%
echo [build-docker] Building and starting the site in Docker Desktop...

set "BRANCH_TAG=%TAG%"
docker compose up --build -d
if errorlevel 1 (
  echo [build-docker] Docker build or start failed. Is Docker Desktop running?
  exit /b 1
)

echo [build-docker] Running at http://localhost:8081
exit /b 0
