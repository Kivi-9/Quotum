@echo off
SET NODE64="C:\Program Files (x86)\Microsoft Visual Studio\2019\Professional\MSBuild\Microsoft\VisualStudio\NodeJs\win-x64\node.exe"

echo ============================================
echo   QUOTUM — Database Migration
echo ============================================
echo.
echo Make sure PostgreSQL is running (or docker-compose up postgres -d)
echo.

cd /d D:\Quotum\backend
%NODE64% node_modules\prisma\build\index.js migrate dev --name init

echo.
echo Migration complete!
pause
