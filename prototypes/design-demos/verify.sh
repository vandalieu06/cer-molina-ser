#!/usr/bin/env bash
# Comprueba scroll horizontal y h1 visible en todas las vistas × 3 anchos (B lleva pantallas extra).
# Requiere el servidor: python3 -m http.server 4400 --directory prototypes
set -euo pipefail
cd "$(dirname "$0")"

BASE="${1:-http://localhost:4400/design-demos}"
printf "%-6s %-9s %-6s %-10s %-10s\n" DIR PANTALLA ANCHO SCROLL_H H1_VISIBLE

BASE_SCREENS="portada listado ficha adoptar nosotros donaciones"
B_EXTRA="colonias voluntariado socios recursos noticias noticia contacto gracias 404"

for d in a b c; do
  SCREENS="$BASE_SCREENS"
  [ "$d" = "b" ] && SCREENS="$BASE_SCREENS $B_EXTRA"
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
      agent-browser open "$BASE/dir-$d/index.html?$Q" >/dev/null
      agent-browser wait 350 >/dev/null
      RES=$(agent-browser eval 'let s = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth; let h = [...document.querySelectorAll("h1")].filter(x => x.getClientRects().length).length; s + " " + h')
      RES=$(printf '%s' "$RES" | tr -d '"')
      SCROLL=$(printf '%s' "$RES" | awk '{print $1}')
      H1=$(printf '%s' "$RES" | awk '{print $2}')
      printf "%-6s %-9s %-6s %-10s %-10s\n" "$d" "$s" "$w" "$SCROLL" "$H1"
    done
  done
done

agent-browser close >/dev/null 2>&1 || true
