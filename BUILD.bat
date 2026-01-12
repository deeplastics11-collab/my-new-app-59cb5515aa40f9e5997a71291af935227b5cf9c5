@echo off
echo ========================================
echo DFMS Fleet Pro - Build Scripts
echo ========================================
echo.
echo Choose what to build:
echo.
echo [1] Android APK (Mobile App)
echo [2] Windows Desktop (Admin Dashboard)
echo [3] Both
echo [4] Exit
echo.
set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" goto android
if "%choice%"=="2" goto windows
if "%choice%"=="3" goto both
if "%choice%"=="4" goto end

:android
echo.
echo ========================================
echo Building Android APK...
echo ========================================
echo.
echo Make sure you have:
echo - Node.js installed
echo - EAS CLI installed (npm install -g eas-cli)
echo - Expo account (run: eas login)
echo.
pause
cd /d "%~dp0"
call npx eas build -p android --profile preview --local
if errorlevel 1 (
    echo.
    echo Local build failed, trying cloud build...
    call npx eas build -p android --profile preview
)
echo.
echo Android APK build complete!
echo Check the output folder for the APK file.
if "%choice%"=="3" goto windows
goto end

:windows
echo.
echo ========================================
echo Building Windows Desktop App...
echo ========================================
echo.
cd /d "%~dp0admin-dashboard-desktop"
echo Installing dependencies...
call npm install
echo.
echo Building Windows executable...
call npm run build:win
echo.
echo Windows build complete!
echo Check admin-dashboard-desktop\dist folder for:
echo - DFMS Fleet Pro Admin-Setup-1.0.0.exe (Installer)
echo - DFMS Fleet Pro Admin-Portable-1.0.0.exe (Portable)
goto end

:both
goto android

:end
echo.
echo ========================================
echo Build process finished!
echo ========================================
pause
