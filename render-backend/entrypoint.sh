#!/bin/sh
set -eu

PORT="${PORT:-10000}"
PANEL_USER="${PANEL_USER:-admin}"
PANEL_PASS="${PANEL_PASS:-}"
PANEL_PATH="${PANEL_PATH:-/freedom-panel}"

case "$PORT" in
    ''|*[!0-9]*) echo "PORT yalnızca sayısal değer olmalıdır." >&2; exit 1 ;;
esac
if [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
    echo "PORT 1-65535 aralığında olmalıdır." >&2
    exit 1
fi
case "$PANEL_PATH" in
    /*) ;;
    *) echo "PANEL_PATH / ile başlamalıdır." >&2; exit 1 ;;
esac
case "$PANEL_PATH" in
    *[!a-zA-Z0-9_/-]*) echo "PANEL_PATH yalnızca harf, rakam, _, - ve / içerebilir." >&2; exit 1 ;;
esac
case "$PANEL_PATH" in
    /|*/|*//*) echo "PANEL_PATH / olmamalı ve sondaki/tekrarlanan / işaretlerini içermemelidir." >&2; exit 1 ;;
esac
if [ -z "$PANEL_PASS" ]; then
    echo "PANEL_PASS zorunludur; Render ortam değişkenlerinde güvenli bir parola tanımlayın." >&2
    exit 1
fi

export PORT PANEL_PATH PANEL_USER PANEL_PASS
mkdir -p /run/nginx /var/log/nginx "${SUI_DB_FOLDER:-/app/db}"

# Yalnızca şablondaki bu iki değişkeni değiştir; Nginx'in $host, $http_* gibi
# çalışma zamanı değişkenleri envsubst tarafından bozulmadan bırakılır.
envsubst '${PORT} ${PANEL_PATH}' \
    < /etc/nginx/templates/nginx.conf.template \
    > /etc/nginx/nginx.conf
nginx -t

# S-UI'nin yerel panelini ve outbound yapılandırmasını verilen kimlik bilgileriyle ayarla.
/app/sui setting -username "$PANEL_USER" -password "$PANEL_PASS" \
    -port 2095 -webBasePath "$PANEL_PATH"

/app/sui &
SUI_PID=$!
nginx -g 'daemon off;' &
NGINX_PID=$!

shutdown() {
    trap - TERM INT
    kill "$SUI_PID" "$NGINX_PID" 2>/dev/null || true
    wait "$SUI_PID" "$NGINX_PID" 2>/dev/null || true
}
trap shutdown TERM INT

# Konteyneri iki ana süreçten herhangi biri sonlandığında kapat.
while :; do
    if ! kill -0 "$SUI_PID" 2>/dev/null; then
        wait "$SUI_PID" || STATUS=$?
        STATUS="${STATUS:-1}"
        echo "S-UI beklenmedik şekilde sonlandı (kod: $STATUS)." >&2
        kill "$NGINX_PID" 2>/dev/null || true
        exit "$STATUS"
    fi
    if ! kill -0 "$NGINX_PID" 2>/dev/null; then
        wait "$NGINX_PID" || STATUS=$?
        STATUS="${STATUS:-1}"
        echo "Nginx beklenmedik şekilde sonlandı (kod: $STATUS)." >&2
        kill "$SUI_PID" 2>/dev/null || true
        exit "$STATUS"
    fi
    sleep 2 &
    wait $!
done
