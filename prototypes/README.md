# Prototipo de la nueva web · CER Molina Segura

Estado: **la dirección B · Casa de acogida está elegida y prototipada al completo**:
las 15 pantallas del menú (portada, listado, ficha, cómo adoptar, nosotros,
donaciones, colonias, voluntariado, socios, recursos, noticias con su ficha,
contacto, gracias) más la 404. Pendiente de aprobación final de CER para pasar a la
spec SDD y implementarse en `src/`.

## Cómo abrir

```bash
python3 -m http.server 4400 --directory prototypes
# http://localhost:4400 → redirige al prototipo
# http://localhost:4400/web/ → directo (http://localhost:4400/web/?screen=noticias, etc.)
```

## Mapa

```
prototypes/
├── index.html          redirect → web/
├── README.md           este archivo
├── data/cats.json      datos reales (14 gatos, cifras) extraídos de las fichas
├── web/                EL PROTOTIPO ELEGIDO (única base, local y Netlify)
│   ├── index.html      shell multipantalla: ?screen= y selector flotante
│   ├── style.css
│   ├── app.js
│   ├── assets/         fotos reales, logo y Montserrat
│   ├── captures/       capturas 390/1440 + fulls (regenerables con shoot.sh)
│   ├── historial/      PROMPT.md y los briefs de los lotes (proceso)
│   ├── verification.md 17 pasadas de verificación y revisión del dueño
│   ├── direction-approved.md  registro de la elección de la dirección B
│   ├── README.md        detalle del prototipo (reglas, material real, límites)
│   ├── verify.sh        scroll horizontal y h1 en las 15 pantallas × 3 anchos
│   ├── shoot.sh         capturas de las 15 pantallas × 2 anchos
│   ├── make-netlify.sh  genera el ZIP de Netlify
│   └── netlify.toml, robots.txt, _headers, LEEME.txt
├── admin/              prototipo local del backoffice: gatos, noticias, equipo y recursos
└── no-escogido/        ARCHIVO HISTÓRICO de la elección (dir-a y dir-c congeladas)
    └── LEEME.md        qué es y cómo abrirlo
```

## Historial breve

1. **Tres rondas descartadas** (one-pagers de arte, shells utilitarios, shells con
   tipografía ajena): sin carácter o sin navegación real.
2. **Ronda buena**: tres direcciones con Montserrat (la del sitio), movimiento vivo
   controlado y selector multipantalla. Se presentaron y el dueño eligió: «Ha ganado
   la B» (2026-11-26).
3. **La B se extendió por lotes**: 6 pantallas iniciales → colonias y voluntariado
   (lote 1) → socios y recursos (lote 2) → noticias con ficha, contacto, gracias y
   404 (lote 3). El detalle, en `web/verification.md`.

Todo el material es real o está marcado «Pendiente de CER»: nada inventado.
Comparar con el sitio actual: `pnpm dev` en `:4322`, base `/cer-molina-ser`.

## Panel de gestión

`admin/` es el prototipo local del backoffice, con el lenguaje visual de B y datos reales
del repositorio. No se despliega: se abre en local con el mismo servidor.

```text
http://localhost:4400/admin/
```

Incluye gatos, noticias, equipo, recursos y usuarios, con roles admin/editora, estados de
carga, error y sesión caducada. El detalle está en `admin/README.md` y la verificación en
`admin/verification.md`.

