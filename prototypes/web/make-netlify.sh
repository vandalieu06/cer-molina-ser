#!/usr/bin/env bash
# Genera el ZIP que se sube a Netlify desde la única base (web/).
# El ZIP abre directamente en el shell del prototipo.
# Incluye solo lo que se publica: no capturas, docs ni scripts.
set -euo pipefail
cd "$(dirname "$0")"

ZIP="../cer-molina-segura-prototipo-netlify.zip"
rm -f "$ZIP"

zip -r "$ZIP" \
  index.html \
  style.css \
  app.js \
  assets/fonts assets/cats-photo assets/casa-photo assets/web assets/logo.webp \
  netlify.toml robots.txt _headers LEEME.txt \
  -x "*.DS_Store" >/tmp/cer-netlify-zip.log

unzip -t "$ZIP" | tail -1
ls -lh "$ZIP"
