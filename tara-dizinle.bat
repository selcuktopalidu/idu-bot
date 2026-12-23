@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PYTHONUTF8=1
if not exist .ortam (
  py -3 -m venv .ortam || (echo Once python.org adresinden Python kurun. & pause & exit /b 1)
  .ortam\Scripts\pip install -q -r yapay-zeka\requirements-tarama.txt
  .ortam\Scripts\playwright install chromium
)
set IDIL_AYAR=%cd%\yapay-zeka\ayar-dizin.json
.ortam\Scripts\python yapay-zeka\tara.py --oto %*
.ortam\Scripts\python yapay-zeka\dizin.py yayin\bellek
pause
