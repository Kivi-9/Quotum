@echo off
SET NODE64="C:\Program Files (x86)\Microsoft Visual Studio\2019\Professional\MSBuild\Microsoft\VisualStudio\NodeJs\win-x64\node.exe"

echo ============================================
echo   QUOTUM — Development Server
echo ============================================
echo.
echo [1/2] Starting backend (http://localhost:3001)...
start "Quotum Backend" cmd /k "cd /d D:\Quotum\backend && %NODE64% node_modules\ts-node-dev\lib\bin.js --respawn --transpile-only src/index.ts"

timeout /t 3 /nobreak >nul

echo [2/2] Starting frontend (http://localhost:5173)...
start "Quotum Frontend" cmd /k "cd /d D:\Quotum\frontend && %NODE64% node_modules\vite\bin\vite.js"

echo.
echo  Backend  -> http://localhost:3001
echo  Frontend -> http://localhost:5173
echo.
echo Press any key to exit this window (servers keep running)
pause >nul
