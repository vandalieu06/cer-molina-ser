# CER Molina Segura · prototipo de la nueva web (dirección B)

La **dirección B · Casa de acogida** fue la elegida (2026-11-26, «Ha ganado la B») y
este directorio es su prototipo completo: **un solo shell** con las **15 pantallas del
menú** (las seis iniciales, colonias felinas y voluntariado, hazte socio/a y recursos,
noticias con su ficha, contacto y gracias, más la 404). Las direcciones A y C,
congeladas el día de la elección, viven en `../no-escogido/` como histórico.

**No es una landing** y no son páginas sueltas: es un selector multipantalla. En móvil
y escritorio se cambia de pantalla con un selector flotante de desarrollo abajo al
centro (`.proto-top`), oculto en las capturas con `&shot=1`; `←/→` también funcionan.

## Abrir

```bash
# desde la raíz del repo
python3 -m http.server 4400 --directory prototypes
# http://localhost:4400            → redirige aquí
# http://localhost:4400/web/       → el prototipo (pantalla por defecto: portada)
```

## Contrato de URL

```
web/?screen=portada              pantalla por defecto; un valor inválido cae en portada
web/?screen=listado
web/?screen=ficha&c=lila        la ficha admite ?c=slug (14 gatos)
web/?screen=adoptar
web/?screen=nosotros
web/?screen=donaciones
web/?screen=colonias
web/?screen=voluntariado
web/?screen=socios
web/?screen=recursos
web/?screen=noticias
web/?screen=noticia&n=campana-invierno   la ficha de noticia admite ?n=slug (4 entradas)
web/?screen=contacto
web/?screen=gracias
web/?screen=404
web/?screen=listado&shot=1       oculta el selector para capturas
```

El formulario de contacto es una demostración honesta (no envía correos); los demás
formularios, el email y las redes son enlaces externos explícitos y abren en pestaña
nueva.

Para comparar con el sitio actual, arranca `pnpm dev` en otra terminal
(`http://localhost:4322/cer-molina-ser`); el prototipo no enlaza allí.

## Estructura

```
web/
├── index.html           shell con las 15 pantallas (?screen=)
├── style.css
├── app.js               datos reales embebidos (gatos, entradas del blog)
├── assets/              fotos, logo y Montserrat (runtime)
│   ├── cats-photo/      recortes centrados en el gato (en adopción)
│   ├── casa-photo/      gatos ya en casa
│   ├── web/             fotos de las secciones + portada del blog + 404
│   ├── cats/, casa/     carteles originales
│   └── fonts/           Montserrat 400-900
├── captures/            capturas 390/1440 sin marcos + fulls
├── historial/           PROMPT.md y briefs de los lotes
├── verification.md      checklist y resultados (17 pasadas)
├── direction-approved.md registro de la elección y overrides del dueño
├── shoot.sh             capturas de las 15 vistas con &shot=1
├── verify.sh            scroll horizontal y h1 visible a 390/768/1440
├── make-netlify.sh      genera el ZIP de Netlify
├── LEEME.txt            instrucciones de despliegue y feedback
├── netlify.toml         publicar la raíz, sin build
├── robots.txt           no indexar
└── _headers             X-Robots-Tag: noindex
```

Esta carpeta es la **única base** del prototipo. No hay copia para Netlify: el ZIP se
genera desde aquí con `./make-netlify.sh` (shell + assets de runtime + configuración,
sin capturas ni docs).

## La dirección B

Foto primero: fotos reales a sangre, tarjetas suaves de 24-28 px, una sola banda oscura
por pantalla como ancla, barra de adopción que aparece al bajar en móvil y raíles
deslizables en listados. Movimiento: reveals suaves, zoom contenido, transición
doméstica. Conserva crema `#f9f7f2`, granate `#800000`, dorado `#d4af37` (siempre como
superficie con texto oscuro), Montserrat, tarjetas redondeadas y fotos reales.

**Elección (2026-11-26):** la B, con la frase «Ha ganado la B». Las pantallas nuevas
fueron iteraciones dentro de la dirección elegida, exentas del gate de tres direcciones
(registrado en `direction-approved.md`). Lote 1: colonias y voluntariado. Lote 2:
socios y recursos. Lote 3: noticias con ficha, contacto, gracias y 404. El histórico
de A y C está en `../no-escogido/`.

## Material real

- `assets/cats-photo/*.webp`: 14 fichas originales en adopción, recortadas.
- `assets/casa-photo/*.webp`: 10 gatos adoptados, con el mismo recorte.
- `assets/web/*.webp`: fotos reales (historia, colonias, método, refugio,
  colonia-felina, portada del blog y 404).
- `../data/cats.json`: nav, 14 gatos con sexo/edad/carácter/casos especiales y cifras
  reales (14 en adopción, 7 machos, 7 hembras, 2 gatitos).
- `assets/logo.webp`, email y redes de CER; formulario real de socios (spec 05).

No hay nombres de personas, testimonios, cifras ni fotos de stock. Los huecos de CER se
marcan como pendientes: aviso legal, equipo, fotos del refugio, dirección y teléfono,
ficha médica/fecha de entrada, aportación económica, los archivos de Recursos y las
cuatro entradas del blog («Por confirmar»).

## Verificación

Ver `verification.md`. Se comprueba con `agent-browser`:

- 0 scroll horizontal a 390, 768 y 1440 en las 15 pantallas (45 vistas).
- Un solo `h1` visible por pantalla.
- Menú móvil accesible; filtros y estado vacío; fichas por `?c=` y `?n=`.
- Selector de pantallas abajo al centro, `←/→`, URL estable y `&shot=1`.
- Contraste AA, etiquetas ≥12 px, cuerpo ≥16 px y objetivos ≥44 px.
- `prefers-reduced-motion` desactiva el movimiento.

## Límites

Prototipo desechable. No se ha tocado `src/` ni `public/`. Cualquier implementación real
exige una spec SDD aprobada (`specs/<version>/`) y la dirección elegida registrada en
`direction-approved.md`.
