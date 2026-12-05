@echo off
chcp 65001 >nul
title MOOD WORLD - telefon yayini rolesi
rem ================================================================
rem  MOOD WORLD - iPhone ile yayin, bilgisayardan yonetim
rem  1) Gizli anahtar olusturur (bir kez; %LOCALAPPDATA%\MoodWorld\anahtar.txt)
rem  2) Role sunucusunu baslatir (ev Wi-Fi'nizde, port 8787)
rem  3) Yonetim panelini tarayicida acar; panel iPhone adresini gosterir
rem  TikTok'a baglanmaz, hesabiniza giris yapmaz, yayin baslatmaz.
rem  Bu pencere acik kaldigi surece telefon ile panel haberlesir.
rem ================================================================
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kurun. & pause & exit /b 1)
set "KDIR=%LOCALAPPDATA%\MoodWorld"
if not exist "%KDIR%" mkdir "%KDIR%"
if not exist "%KDIR%\anahtar.txt" (
  powershell -NoProfile -Command "$c='abcdefghjkmnpqrstuvwxyz23456789'.ToCharArray(); $b=New-Object byte[] 16; [System.Security.Cryptography.RNGCryptoServiceProvider]::new().GetBytes($b); -join ($b | ForEach-Object { $c[$_ %% $c.Length] }) | Set-Content -NoNewline -Encoding ascii '%KDIR%\anahtar.txt'"
)
set /p MOOD_KEY=<"%KDIR%\anahtar.txt"
set "PORT=8787"
echo.
echo Ilk calistirmada Windows Guvenlik Duvari "Node.js" icin izin sorabilir:
echo "Ozel agler" kutusunu isaretleyip "Izin ver" deyin (telefonun baglanabilmesi icin).
echo.
start "" /min powershell -NoProfile -Command "Start-Sleep 2; Start-Process 'http://localhost:%PORT%/admin.html?relay=self&key=%MOOD_KEY%'"
node server\relay.mjs
echo.
echo Role durdu. Pencereyi kapatabilirsiniz.
pause
