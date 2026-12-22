@echo off
setlocal
title Update woodiie.com
cd /d "%~dp0"

set "PY="
py -3 --version >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys; sys.exit(sys.version_info < (3, 9))" >nul 2>&1 && set "PY=python"
if not defined PY goto nopython

%PY% tools\update_site.py
echo.
pause
exit /b

:nopython
echo This needs Python, which isn't installed yet.
echo Get it from https://www.python.org/downloads/ and run this file again.
echo.
pause
