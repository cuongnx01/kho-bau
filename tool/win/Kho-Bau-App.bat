@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY="
for /f "delims=" %%P in ('dir /b /ad /o-n "%LOCALAPPDATA%\Programs\Python\Python3*" 2^>nul') do if not defined PY if exist "%LOCALAPPDATA%\Programs\Python\%%P\python.exe" "%LOCALAPPDATA%\Programs\Python\%%P\python.exe" -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY="%LOCALAPPDATA%\Programs\Python\%%P\python.exe"
for /f "delims=" %%P in ('dir /b /ad /o-n "%ProgramFiles%\Python3*" 2^>nul') do if not defined PY if exist "%ProgramFiles%\%%P\python.exe" "%ProgramFiles%\%%P\python.exe" -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY="%ProgramFiles%\%%P\python.exe"
if not defined PY python -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY=python
if not defined PY py -3 -c "import sys;sys.exit(sys.version_info[:2]<(3,10))" >nul 2>nul && set PY=py -3
if not defined PY wscript.exe "%~dp0Thieu-Python.vbs"
if not defined PY exit /b 1
%PY% -c "import yt_dlp, imageio_ffmpeg" >nul 2>nul
if errorlevel 1 %PY% -m pip install -q --disable-pip-version-check -U yt-dlp imageio-ffmpeg >nul 2>nul
%PY% tai-video.py --app
