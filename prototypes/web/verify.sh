#!/usr/bin/env bash
# Comprueba scroll horizontal y h1 visible en las 15 pantallas × 3 anchos.
# Requiere el servidor: python3 -m http.server 4400 --directory prototypes
set -euo pipefail
cd "$(dirname "$0")"

BASE="${1:-http://localhost:4400/web}"
printf "%-12s %-6s %-10s %-10s\n" PANTALLA ANCHO SCROLL_H H1_VISIBLE

SCREENS="portada listado ficha adoptar nosotros donaciones colonias voluntariado socios recursos noticias noticia contacto gracias 404"

for s in $SCREENS; do
  case "$s" in
    ficha)    Q="screen=ficha&c=lila&shot=1" ;;
    noticia)  Q="screen=noticia&n=campana-invierno&shot=1" ;;
    *)        Q="screen=$s&shot=1" ;;
  esac
  for w in 390 768 1440; do
    h=844
    [ "$w" = "768" ] && h=1024
    [ "$w" = "1440" ] && h=900
    agent-browser set viewport "$w" "$h" >/dev/null
    agent-browser open "$BASE/index.html?$Q" >/dev/null
    agent-browser wait 350 >/dev/null
    RES=$(agent-browser eval 'let s = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth; let h = [...document.querySelectorAll("h1")].filter(x => x.getClientRects().length).length; s + " " + h')
    RES=$(printf '%s' "$RES" | tr -d '"')
    SCROLL=$(printf '%s' "$RES" | awk '{print $1}')
    H1=$(printf '%s' "$RES" | awk '{print $2}')
    printf "%-12s %-6s %-10s %-10s\n" "$s" "$w" "$SCROLL" "$H1"
  done
done

agent-browser close >/dev/null 2>&1 || true
