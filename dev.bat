@echo off
setlocal
cd /d "%~dp0"

if "%~1"=="" goto help
if /i "%~1"=="help" goto help

for %%C in (up start stop restart down logs status test prod shell) do (
  if /i "%~1"=="%%C" goto check
)
echo Unknown command: %~1
echo.
call :usage
exit /b 1

:check
docker info >nul 2>&1
if errorlevel 1 (
  echo Docker is not running. Open Docker Desktop, wait until it is ready, then try again.
  exit /b 1
)
goto %~1

:up
echo Page: http://localhost:5173   Press Ctrl+C to stop.
docker compose up --build web
exit /b %errorlevel%

:start
docker compose up --build --detach web
if errorlevel 1 exit /b 1
echo Running in the background: http://localhost:5173
exit /b 0

:stop
docker compose --profile prod stop
exit /b %errorlevel%

:restart
docker compose up --build --detach --force-recreate web
if errorlevel 1 exit /b 1
echo Restarted: http://localhost:5173
exit /b 0

:down
docker compose --profile prod down --remove-orphans
exit /b %errorlevel%

:logs
docker compose logs --follow --tail 100 web
exit /b %errorlevel%

:status
docker compose --profile prod ps --all
exit /b %errorlevel%

:test
docker compose --profile prod build prod
if errorlevel 1 (
  echo TEST FAILED. The error is above.
  exit /b 1
)
echo Test passed: no type errors, and the production build works.
exit /b 0

:prod
docker compose --profile prod up --build --detach prod
if errorlevel 1 exit /b 1
echo Production version: http://localhost:8080
exit /b 0

:shell
docker compose exec web sh
exit /b %errorlevel%

:help
call :usage
exit /b 0

:usage
echo Usage: .\dev COMMAND
echo.
echo   up        Run the app and stay attached to this terminal
echo   start     Run the app in the background
echo   stop      Stop the containers without deleting them
echo   restart   Rebuild and restart the app in the background
echo   down      Stop and delete the containers, keep volumes
echo   logs      Follow the output of the running app
echo   status    List the containers
echo   test      Check types and make a production build
echo   prod      Run the production version in the background
echo   shell     Open a terminal inside the running container
exit /b 0
