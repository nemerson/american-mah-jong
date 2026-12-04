@echo off
title American Mah Jong - Play Online
echo.
echo  ==========================================
echo   American Mah Jong - Online Host Launcher
echo  ==========================================
echo.
echo  Building latest code...
echo.
call npm run build
if errorlevel 1 (
    echo.
    echo  BUILD FAILED. See errors above.
    pause
    exit /b 1
)
echo.
npm run online
pause
