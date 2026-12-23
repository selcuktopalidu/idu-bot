#!/usr/bin/env bash
# Siteyi tarar ve yayin/bellek dizinini yeniler. İlk çalıştırma bütün siteyi gezer, sonrakiler yalnız yenileri alır.
set -e; cd "$(dirname "$0")"
[ -d .ortam ] || { python3 -m venv .ortam; .ortam/bin/pip install -q -r yapay-zeka/requirements-tarama.txt; .ortam/bin/playwright install chromium; }
export IDIL_AYAR="$PWD/yapay-zeka/ayar-dizin.json"
.ortam/bin/python yapay-zeka/tara.py --oto "$@"
.ortam/bin/python yapay-zeka/dizin.py yayin/bellek
