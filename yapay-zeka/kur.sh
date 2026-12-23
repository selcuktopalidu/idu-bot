#!/usr/bin/env bash
# Yapay zekâ sunucusu kurulumu. Ubuntu 22.04/24.04.  Kullanım: sudo bash yapay-zeka/kur.sh asistan.idu.edu.tr
set -euo pipefail
ALAN="${1:?Kullanım: sudo bash kur.sh asistan.idu.edu.tr}"
[ "$(id -u)" = 0 ] || { echo "sudo ile çalıştırın"; exit 1; }
KAYNAK="$(cd "$(dirname "$0")/.." && pwd)"; YER=/opt/idu-asistan
command -v ollama >/dev/null || { echo "Önce Ollama'yı kurun: https://ollama.com/download/linux  Sonra bu betiği yeniden çalıştırın."; exit 1; }
apt-get update -q && apt-get install -yq python3-venv nginx poppler-utils tesseract-ocr tesseract-ocr-tur antiword catdoc
id idu-asistan >/dev/null 2>&1 || useradd --system --home-dir "$YER" --shell /usr/sbin/nologin idu-asistan
mkdir -p "$YER"
# yeniden kurulumda ayar.json korunur
[ -f "$YER/yapay-zeka/ayar.json" ] && cp "$YER/yapay-zeka/ayar.json" /tmp/idu-asistan-ayar.json || true
cp -r "$KAYNAK/kaynak" "$KAYNAK/yayin" "$KAYNAK/araclar" "$KAYNAK/yapay-zeka" "$YER/"
[ -f /tmp/idu-asistan-ayar.json ] && mv /tmp/idu-asistan-ayar.json "$YER/yapay-zeka/ayar.json" || true
python3 -m venv "$YER/ortam"
"$YER/ortam/bin/pip" install -q -r "$YER/yapay-zeka/requirements.txt"
PLAYWRIGHT_BROWSERS_PATH="$YER/tarayici" "$YER/ortam/bin/playwright" install --with-deps chromium
chown -R idu-asistan: "$YER"
oku() { python3 -c "import json;print(json.load(open('$YER/yapay-zeka/ayar.json'))['$1'])"; }
ollama pull "$(oku model)"; ollama pull "$(oku gomme_modeli)"

cat > /etc/systemd/system/idu-asistan.service <<S
[Unit]
Description=IDU asistan yapay zeka sunucusu
After=network-online.target ollama.service
[Service]
User=idu-asistan
WorkingDirectory=$YER/yapay-zeka
ExecStart=$YER/ortam/bin/uvicorn sunucu:uyg --host 127.0.0.1 --port 8090 --proxy-headers --forwarded-allow-ips 127.0.0.1 --no-access-log
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$YER/yapay-zeka
[Install]
WantedBy=multi-user.target
S
tarama() { cat > "/etc/systemd/system/$1.service" <<S
[Unit]
Description=IDU asistan site taramasi ($1)
[Service]
Type=oneshot
User=idu-asistan
Environment=PLAYWRIGHT_BROWSERS_PATH=$YER/tarayici HOME=$YER
WorkingDirectory=$YER/yapay-zeka
ExecStart=$YER/ortam/bin/python tara.py $2
S
cat > "/etc/systemd/system/$1.timer" <<S
[Unit]
Description=$1 zamanlayici
[Timer]
OnCalendar=$3
Persistent=true
[Install]
WantedBy=timers.target
S
}
tarama idu-asistan-yeni "" "*:07,37"
tarama idu-asistan-tam "--tam" "Sun 03:20"
cat > /etc/nginx/sites-available/idu-asistan <<S
server {
    listen 80;
    server_name $ALAN;
    root $YER/yayin;
    location = /bilgi.json { add_header Access-Control-Allow-Origin *; add_header Cache-Control no-cache; }
    location ~ ^/(sor|durum)\$ {
        proxy_pass http://127.0.0.1:8090;
        proxy_set_header X-Forwarded-For \$remote_addr;
        proxy_http_version 1.1;
        proxy_buffering off;
        proxy_read_timeout 150s;
        client_max_body_size 32k;
    }
}
S
ln -sf /etc/nginx/sites-available/idu-asistan /etc/nginx/sites-enabled/idu-asistan
nginx -t && systemctl reload nginx
systemctl daemon-reload
systemctl enable --now idu-asistan.service idu-asistan-yeni.timer idu-asistan-tam.timer
systemctl restart idu-asistan.service
systemctl start --no-block idu-asistan-tam.service
echo "Kuruldu. İlk tarama arka planda başladı; izlemek için: journalctl -fu idu-asistan-tam"
echo "Durum: curl http://127.0.0.1:8090/durum      HTTPS sertifikasını $ALAN için tanımlamayı unutmayın."
