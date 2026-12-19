@echo off
rem Klik dua kali untuk menjalankan situs di laptop. Tutup jendela ini, dan servernya ikut mati.
title LVL1000AI lokal - tutup jendela ini untuk mematikan
cd /d "%~dp0"

if not exist node_modules (
  echo Memasang paket untuk pertama kali...
  call npm install || goto gagal
)

netstat -ano | findstr ":3000" | findstr "LISTENING" >nul && (
  echo Port 3000 sedang dipakai program lain. Tutup dulu program itu, lalu jalankan lagi.
  pause
  exit /b 1
)

rem Browser dibuka begitu server siap. Pembantunya ada di jendela yang sama, jadi ikut mati saat jendela ditutup.
if not defined NO_BROWSER start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 180;$i++){try{Invoke-WebRequest http://localhost:3000/ -UseBasicParsing -TimeoutSec 3 | Out-Null; Start-Process 'http://localhost:3000/?3d'; break}catch{Start-Sleep 1}}"

echo.
echo Situs berjalan di http://localhost:3000/?3d
echo Untuk mematikan: tutup jendela ini, atau tekan Ctrl+C.
echo.
call npm run dev
exit /b

:gagal
echo Gagal memasang paket. Pastikan Node.js sudah terpasang dan internet tersambung.
pause
exit /b 1
