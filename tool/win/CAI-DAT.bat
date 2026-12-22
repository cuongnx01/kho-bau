@echo off
chcp 65001 >nul
title Cai Kho bau cua Cuong
cd /d "%~dp0"
if not exist "%~dp0tai-video.py" goto thieufile
echo ==== CAI KHO BAU CUA CUONG ====
echo.
call :timpy
if defined PY goto copy
echo May nay chua co Python (mien phi, can de chay tool).
echo Bam mot phim bat ky de cai Python bang bo cai cua Windows.
echo Neu no hoi dong y dieu khoan thi ong doc roi go Y va bam Enter.
pause >nul
winget --version >nul 2>nul
if errorlevel 1 goto tucai
winget install -e --id Python.Python.3.13 --scope user
call :timpy
if defined PY goto copy
:tucai
echo.
echo Chua tu cai duoc Python. Trang tai Python sap mo ra:
echo tai ban moi nhat, tich o "Add python.exe to PATH" roi bam Install.
echo Cai xong ong bam dup lai file CAI-DAT.bat nay.
start "" https://www.python.org/downloads/
pause
exit /b 1
:copy
echo Da co Python. Dang cai bo tai video, lan dau mat vai phut...
%PY% -m pip install -q --disable-pip-version-check -U "yt-dlp[default]" deno imageio-ffmpeg
if errorlevel 1 %PY% -m pip install -q --disable-pip-version-check -U yt-dlp imageio-ffmpeg
if errorlevel 1 goto loimang
echo Dang gan nut mo tool tren web...
reg add "HKCU\Software\Classes\khobau-tai-video" /ve /t REG_SZ /d "URL:Kho bau tai video" /f >nul
reg add "HKCU\Software\Classes\khobau-tai-video" /v "URL Protocol" /t REG_SZ /d "" /f >nul
reg add "HKCU\Software\Classes\khobau-tai-video\shell\open\command" /ve /t REG_SZ /d "wscript.exe \"%~dp0Kho-Bau-Web.vbs\"" /f >nul
echo Dang tao bieu tuong ngoai man hinh...
wscript.exe "%~dp0Tao-Bieu-Tuong.vbs"
echo.
echo XONG. Tool dang mo len. Tu gio ong bam dup bieu tuong "Kho bau cua Cuong" ngoai man hinh.
echo Dung xoa hoac di chuyen thu muc nay. Neu di chuyen thi chay lai file CAI-DAT.bat.
wscript.exe "%~dp0Kho-Bau.vbs"
pause
exit /b 0
:loimang
echo Cai bo tai chua duoc. Ong kiem tra mang roi bam dup lai file nay.
pause
exit /b 1
:thieufile
echo Khong thay file tai-video.py canh file nay.
echo Ong chuot phai vao file zip, chon Extract All, roi chay CAI-DAT.bat trong thu muc vua giai nen.
pause
exit /b 1
:timpy
set "PY="
for /f "delims=" %%P in ('dir /b /ad /o-n "%LOCALAPPDATA%\Programs\Python\Python3*" 2^>nul') do if not defined PY if exist "%LOCALAPPDATA%\Programs\Python\%%P\python.exe" "%LOCALAPPDATA%\Programs\Python\%%P\python.exe" -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY="%LOCALAPPDATA%\Programs\Python\%%P\python.exe"
for /f "delims=" %%P in ('dir /b /ad /o-n "%ProgramFiles%\Python3*" 2^>nul') do if not defined PY if exist "%ProgramFiles%\%%P\python.exe" "%ProgramFiles%\%%P\python.exe" -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY="%ProgramFiles%\%%P\python.exe"
if not defined PY python -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY=python
if not defined PY py -3 -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY=py -3
exit /b 0
