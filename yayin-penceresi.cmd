@echo off
chcp 65001 >nul
rem ================================================================
rem  MOOD WORLD - TikTok LIVE Studio icin yayin penceresi
rem  - Sahne penceresi: 9:16, ekran yuksekligine gore boyutlanir, imlec gizli,
rem    dokunmadan sesli baslar (otomatik ses izni yalnizca bu ayri profilde).
rem  - Yonetim paneli: ayni profilde acilir (butonlar sahneye bu sayede ulasir).
rem  - Arka planda kalinca animasyon yavaslamasin diye kisitlama kapali.
rem  Hicbir hesaba giris yapmaz, hicbir sey yuklemez, yayin baslatmaz.
rem ================================================================
set "URL=https://ghaskokaya-a11y.github.io/mood-world/"
if /I "%~1"=="yerel" set "URL=http://localhost:5173/"
set "PROFIL=%LOCALAPPDATA%\MoodWorldYayin"

rem Ekranin kullanilabilir yuksekligine gore 9:16 pencere boyutu
for /f "usebackq tokens=1,2" %%a in (`powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; $h=[System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea.Height-20; $w=[int]($h*9/16); Write-Output ($w.ToString()+' '+$h.ToString())"`) do (
  set "PW=%%a"
  set "PH=%%b"
)
if not defined PW set "PW=486"
if not defined PH set "PH=864"

set "BAYRAK=--user-data-dir="%PROFIL%" --autoplay-policy=no-user-gesture-required --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling --no-first-run"

echo Sahne penceresi aciliyor (%PW%x%PH%) : %URL%?yayin=1
start "" msedge %BAYRAK% --app="%URL%?yayin=1" --window-size=%PW%,%PH% --window-position=0,0
timeout /t 2 /nobreak >nul
echo Yonetim paneli aciliyor : %URL%admin.html
start "" msedge %BAYRAK% --app="%URL%admin.html" --window-size=900,%PH% --window-position=%PW%,0
echo.
echo Simdi TikTok LIVE Studio'da "MOOD WORLD" penceresini kaynak olarak ekleyin.
echo Adimlar: docs\LIVE_STUDIO_KURULUM.md
