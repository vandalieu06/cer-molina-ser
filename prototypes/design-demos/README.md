# CER Molina Segura · prototipo de rediseño

Tres direcciones de interfaz para las pantallas del sitio. La **dirección B · Casa de
acogida** fue la elegida (2026-11-26, «Ha ganado la B») y se está completando por lotes
hasta cubrir todo el menú; A y C quedan congeladas con sus seis pantallas como histórico
de la elección. Cada dirección es **un shell** con sus pantallas, su `style.css` y su
`app.js`. En B, las pantallas se cambian con un selector flotante de desarrollo abajo
al centro, como la barra antigua, oculto en las capturas.

**No es una landing** y no son páginas sueltas: es un selector multipantalla.

## Abrir

```bash
# desde la raíz del repo
python3 -m http.server 4400 --directory prototypes
# selector: http://localhost:4400/design-demos/index.html
```

## Contrato de URL

```
dir-a/index.html?screen=portada
dir-a/index.html?screen=listado
dir-a/index.html?screen=ficha&c=lila
dir-a/index.html?screen=adoptar
dir-a/index.html?screen=nosotros
dir-a/index.html?screen=donaciones
dir-b/index.html?screen=colonias            ← solo en B (lote 1)
dir-b/index.html?screen=voluntariado        ← solo en B (lote 1)
dir-b/index.html?screen=socios              ← solo en B (lote 2)
dir-b/index.html?screen=recursos            ← solo en B (lote 2)
dir-a/index.html?screen=listado&shot=1     ← oculta la barra para capturas
```

- `screen` por defecto: `portada`; un valor inválido cae en `portada`.
- `c` por defecto: `blas`; un slug inválido muestra a Blas con aviso.
- En B, el **selector de pantallas** vive en la esquina superior derecha del header y
  `←/→` también cambia de pantalla. Ya no hay cambio de dirección: la elegida es la B
  (A y C quedan como histórico en el selector de entrada). No se interceptan teclas
  cuando el foco está en un campo o en el selector.
- En A y C las secciones no prototipadas aparecen **desactivadas** en la navegación. En
  B navegan sus diez pantallas (las seis iniciales, colonias felinas y voluntariado del
  lote 1, y hazte socio/a y recursos del lote 2); Noticias y Contacto llegarán en el
  próximo lote. El formulario, el email y las redes son enlaces externos explícitos y
  abren en una pestaña nueva.

Para comparar con el sitio actual, arranca `pnpm dev` en otra terminal
(`http://localhost:4322/cer-molina-ser`); el prototipo no enlaza allí.

## Estructura

```
design-demos/
├── index.html              selector de entrada (A/B/C + enlaces a cada pantalla)
├── directions.md           seis candidatas (tres lógicas × dos) y elección
├── thumbs.html             miniaturas de las seis candidatas
├── direction-approved.md   pendiente de elección (se rellena al elegir)
├── dir-a/                  A · Tablón vivo
│   ├── index.html          shell con las 6 pantallas (?screen=)
│   ├── style.css
│   └── app.js
├── dir-b/                  B · Casa de acogida (elegida; 10 pantallas y creciendo)
├── dir-c/                  C · Cartel de colonia
├── assets/                 fotos, logo y Montserrat (runtime)
├── captures/               capturas 390 y 1440 sin marcos + refs
├── verification.md         checklist y resultados
├── shoot.sh                capturas de las 22 vistas con &shot=1
├── verify.sh               scroll horizontal y h1 visible a 390/768/1440
├── make-netlify.sh         genera el ZIP de Netlify
├── LEEME.txt               instrucciones de despliegue y feedback
├── netlify.toml            publicar la raíz, sin build
├── robots.txt              no indexar
└── _headers                X-Robots-Tag: noindex
```

Esta carpeta es la **única base** del prototipo. No hay una copia para Netlify: el ZIP se
genera desde aquí con `./make-netlify.sh` (incluye solo `index.html`, `dir-*`, los assets
de runtime, `netlify.toml`, `robots.txt`, `_headers` y `LEEME.txt`).

## Las tres direcciones

- **A · Tablón vivo** — editorial de calle: Montserrat 900, retícula asimétrica, reglas
  doradas, sello y cinta con datos reales. El listado es un listín compacto en móvil y una
  retícula de avisos en escritorio. Movimiento: avisos escalonados, sello que gira, cinta lenta.
- **B · Casa de acogida** — foto primero: fotos reales a sangre, tarjetas de 24–28 px, barra
  de adopción que aparece al bajar. Movimiento: reveals suaves, zoom contenido, transición
  doméstica.
- **C · Cartel de colonia** — campaña cívica: bloques granate/dorado, retícula visible y
  cifras reales como estructura. Movimiento: marquesina, contadores y hover seco.

Las tres conservan crema `#f9f7f2`, granate `#800000`, dorado `#d4af37` (siempre como
superficie con texto oscuro), Montserrat, tarjetas redondeadas y fotos reales. Lo que cambia
es el esqueleto y la personalidad del movimiento, no el carácter.

**Elección (2026-11-26):** la B, con la frase «Ha ganado la B». Extender B por lotes está
exento del gate de tres direcciones (iteración dentro de la dirección elegida, registrado
en `direction-approved.md`). Lote 1: colonias felinas y voluntariado. Lote 2: hazte
socio/a y recursos.

## Material real

- `assets/cats/*.webp`: 14 fichas originales en adopción.
- `assets/cats-photo/*.webp`: recortes centrados en el gato (sin el texto del cartel y con las flechas fuera de encuadre), listos para `object-fit: cover`.
- `assets/casa/*.webp` y `assets/casa-photo/*.webp`: 10 gatos adoptados, con el mismo tipo de recorte.
- `assets/web/*.webp`: fotos reales (historia, colonias, método, refugio y colonia-felina) para Sobre nosotros, Donaciones, Colonias y Voluntariado.
- `../data/cats.json`: nav, 14 gatos con sexo/edad/carácter/casos especiales y cifras
  reales (14 en adopción, 7 machos, 7 hembras, 2 gatitos).
- `assets/logo.webp`, email y redes de CER.

No hay nombres de personas, testimonios, cifras ni fotos de stock. Los huecos de CER se
marcan como pendientes: aviso legal, equipo, fotos del refugio, dirección y teléfono, ficha
médica/fecha de entrada, aportación económica y proceso de devolución.

## Verificación

Ver `verification.md`. Se comprueba con `agent-browser`:

- 0 scroll horizontal a 390, 768 y 1440 en las vistas (A y C × 6, B × 10 tras el lote 2).
- Un solo `h1` visible por pantalla.
- Menú móvil accesible; filtros y estado vacío; ficha por `?c=`.
- Selector de pantallas arriba a la derecha, `←/→`, URL estable y `&shot=1`.
- Contraste AA, etiquetas ≥12px, cuerpo ≥16px y objetivos ≥44px.
- `prefers-reduced-motion` desactiva el movimiento.

## Límites

Prototipo desechable. No se ha tocado `src/` ni `public/`. Cualquier implementación real
exige una spec SDD aprobada (`specs/<version>/`) y la dirección elegida en
`direction-approved.md`.
