@echo off
chcp 65001 >nul
title Khoi dong he thong HOMESTAYKS (PHP + Vite + Ngrok)
cd /d "C:\laragon\www\HOMESTAYKS"

:: Tat cac tien trinh cu neu dang chay trung cong
taskkill /F /IM php.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM ngrok.exe >nul 2>&1

echo Dang khoi dong PHP Backend (cong 8000)...
start "HOMESTAYKS - PHP Backend (8000)" cmd /k ""C:\laragon\bin\php\php-8.1.10-Win32-vs16-x64\php.exe" -S localhost:8000 php\index.php"

timeout /t 2 /nobreak >nul

echo Dang khoi dong Ngrok Tunnel (tro ve PHP Backend cong 8000)...
start "HOMESTAYKS - Ngrok Tunnel" cmd /k ""C:\laragon\bin\ngrok\ngrok.exe" http --url=kangaroo-daintily-pardon.ngrok-free.dev 8000"

timeout /t 2 /nobreak >nul

echo Dang khoi dong Vite Frontend (cong 3000)...
start "HOMESTAYKS - Vite Frontend (3000)" cmd /k "npx vite --port 3000"

timeout /t 3 /nobreak >nul

echo Dang mo trinh duyet tai http://localhost:3000 ...
start "" "http://localhost:3000"

exit
