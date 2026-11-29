#!/usr/bin/env bash
# Capturas de las 15 pantallas a 390 y 1440.
# Requiere el servidor: python3 -m http.server 4400 --directory prototypes
# Uso: ./shoot.sh [base_url]
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(pwd)"

BASE="${1:-http://localhost:4400/web}"
OUT="$ROOT/captures"

mkdir -p "$OUT"

SCREENS="portada listado ficha adoptar nosotros donaciones colonias voluntariado socios recursos noticias noticia contacto gracias 404"

for s in $SCREENS; do
  case "$s" in
    ficha)    Q="screen=ficha&c=lila&shot=1" ;;
    noticia)  Q="screen=noticia&n=campana-invierno&shot=1" ;;
    *)        Q="screen=$s&shot=1" ;;
  esac
  for w in 390 1440; do
    h=844
    [ "$w" = "1440" ] && h=900
    agent-browser set viewport "$w" "$h" >/dev/null
    agent-browser open "$BASE/index.html?$Q" >/dev/null
    agent-browser wait 500 >/dev/null
    # Las capturas a página completa no disparan lazy-load ni los reveals:
    # forzamos imágenes, revelamos las entradas y recorremos la página para decodificar.
    agent-browser eval 'document.querySelectorAll("img[loading=lazy]").forEach(i => { i.loading = "eager"; }); const st = document.createElement("style"); st.textContent = "[class*=reveal]{opacity:1!important;transform:none!important;animation:none!important;transition:none!important}"; document.head.append(st); window.scrollTo(0, document.body.scrollHeight);' >/dev/null
    agent-browser wait 900 >/dev/null
    agent-browser eval 'Promise.all([...document.images].map(i => i.decode().catch(() => {}))).then(() => true)' >/dev/null
    agent-browser wait 500 >/dev/null
    agent-browser eval 'window.scrollTo(0, 0)' >/dev/null
    agent-browser wait 350 >/dev/null
    agent-browser screenshot "$OUT/$s-$w.png" >/dev/null
    if [ "$s" = "portada" ]; then
      agent-browser screenshot --full "$OUT/$s-$w-full.png" >/dev/null
    fi
  done
done

agent-browser close >/dev/null 2>&1 || true
echo "Capturas en $OUT"
