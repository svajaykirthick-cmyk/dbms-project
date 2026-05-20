@echo off
title AJ-Node Startup

echo =========================================
echo   AJ-Node - Starting All Servers
echo =========================================

:: Set Maven path
set PATH=C:\Users\KARTHIKEYAN\maven\apache-maven-3.9.6\bin;%PATH%

echo.
echo [1/2] Starting Backend (Spring Boot on :8080)...
start "NexusIMS Backend" cmd /k "cd /d "S:\RPTS-DMBS\Inventory Management Project\backend" && mvn spring-boot:run"

echo Waiting 15 seconds for backend to start...
timeout /t 15 /nobreak > nul

echo.
echo [2/2] Starting Frontend (Vite on :5173)...
start "NexusIMS Frontend" cmd /k "cd /d "S:\RPTS-DMBS\Inventory Management Project\frontend" && npm run dev"

echo.
echo =========================================
echo   Both servers are starting!
echo   Backend  -> http://localhost:8080
echo   Frontend -> http://localhost:5173
echo =========================================
echo.
echo This window can be closed. Each server runs in its own window.
pause
