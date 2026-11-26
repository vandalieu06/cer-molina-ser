#!/usr/bin/env bash
# Genera el ZIP que se sube a Netlify desde la única base (design-demos).
# Incluye solo lo que se publica: no capturas, docs, scripts ni assets de origen.
set -euo pipefail
cd "$(dirname "$0")"

ZIP="../cer-molina-segura-prototipo-netlify.zip"
rm -f "$ZIP"

zip -r "$ZIP" \
  index.html \
  dir-a dir-b dir-c \
  assets/fonts assets/cats-photo assets/casa-photo assets/web assets/logo.webp \
  netlify.toml robots.txt _headers LEEME.txt \
  -x "*.DS_Store" >/tmp/cer-netlify-zip.log

unzip -t "$ZIP" | tail -1
ls -lh "$ZIP"
