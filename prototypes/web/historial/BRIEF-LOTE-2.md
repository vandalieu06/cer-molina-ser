# Brief · Lote 2 del prototipo CER Molina Segura — Socios y Recursos

Para una sesión limpia en `/home/jhonnyc/Dev/projects/personal-works/cer-molina-ser`.
Rama: `feat/prototipo-dir-b` (todo el trabajo está ahí; parte del último commit).

## Qué es esto

Rediseño desechable de la web de CER Molina Segura (protectora de gatos, contenido en
español) que vive en `prototypes/design-demos/`. La **dirección B «Casa de acogida»**
ya está elegida y validada por el dueño (ver `direction-approved.md`, incluido el
override de la foto de ejemplo). Es una iteración dentro de B: **sin gate de
direcciones**. No se toca `src/` ni `public/`: la spec SDD llegará cuando el
prototipo completo esté aprobado.

## Estado del que parte

- dir-b tiene 8 pantallas verificadas: portada, listado, ficha, adoptar, nosotros,
  donaciones, colonias, voluntariado.
- Antes de escribir una línea, lee: `prototypes/design-demos/README.md`,
  `verification.md` (11 pasadas de revisión del dueño; cáscara de cómo se trabaja
  aquí), `direction-approved.md`, y `dir-b/index.html` + `style.css` para calcar el
  vocabulario visual.
- Chrome del prototipo: selector flotante abajo-centro (`.proto-top`), oculto con
  `&shot=1`. Ya no existe el cambio de dirección ni las teclas 1/2/3.
- antislop está en modo `during` (preferencia global) y `huashu-design` permite
  sustituir sus checks de Playwright por `agent-browser` en este entorno.

## Tarea: lote 2 — dos pantallas nuevas SOLO en dir-b (A y C congeladas)

1. **Hazte socio/a** (`?screen=socios`)
2. **Recursos** (`?screen=recursos`)

Contenido real minado de `src/pages/socios.astro` y `src/pages/recursos.astro` y sus
componentes (`src/components/socios*/`, `src/components/recursos*/`). Reglas de la
etapa 1, innegociables:

- Copy verbatim donde exista y **nada inventado**; huecos marcados con `.pending-tag`
  «Pendiente de CER» (ver la transparencia de donaciones para el patrón de lista).
- Enlaces reales: mailto **con asunto** cuando el camino real sea el correo. En
  socios, comprueba el estado real del formulario (la spec 05 lo enlazó; el
  voluntariado ya había sustituido su Google Form por mailto).
- Fotos: solo fotos reales ya publicadas del repo + pendientes honestos. Los 70 webp
  de `src/assets/photos_cer_molina/` NO están publicados y este modelo no puede ver
  imágenes: no los uses a ciegas (delega la vista a un subagente
  `opencode-go/glm-5.3-flash` si hace falta mirar una).
- Lenguaje B, sin inventar patrón nuevo: hero `hero-grid` con `hero-photo-wide` +
  `hero-tag` y `hero-copy` (eyebrow de categoría, h1 con `.accent`, `.lead`,
  `.actions`); secciones `sec-head`; tarjetas paper/cream; **iconos relevantes** en
  `does-mark` (los números decorativos los vetó el dueño); una sola banda oscura por
  pantalla como ancla; cierres `final-cta`; migas `page-head` + `crumb`.

Conexiones que abre este lote:

- En colonias, el pendiente «El modelo descargable llegará con la sección de
  Recursos» pasa a enlazar `?screen=recursos`.
- En voluntariado, la sección de descargas remite a Recursos si procede.

Maquinaria a extender (cáscara del lote 1 en `verification.md`):

- `app.js`: `SCREENS` += `socios`, `recursos`; mapa `titles`; casos de
  `updateAdoptBar`.
- `index.html`: nav de escritorio, menú móvil y pie (activar los dos enlaces),
  opciones del selector `.proto-top`, y cache-bust `?v=` del CSS/JS tocados.
- `verify.sh` y `shoot.sh`: `B_EXTRA` += `socios recursos`.
- Capturas: `./shoot.sh` + fulls de las dos pantallas nuevas.

## Verificación obligatoria

- Servidor: `python3 -m http.server 4400 --directory prototypes` (comprueba si ya
  corre antes de arrancar otro).
- `./verify.sh`: 0 scroll horizontal y 1 h1 en todas las vistas a 390/768/1440.
- axe-core embebido: `agent-browser a11y --selector "[data-screen=socios]"` (y
  recursos): 0 violaciones; los «incomplete» se revisan a mano con cálculo de
  contraste y se documentan.
- Teclado: `←/→` recorren las pantallas nuevas, foco al h1 tras cambiar, menú móvil
  navega y cierra, clic en cada enlace nuevo, `&shot=1` oculta el chrome.
- Sin em dash en el copy (R-02). Delivery Gate de antislop antes de entregar,
  con informe.
- Entrada «Duodécima pasada» en `verification.md` y commits en
  `feat/prototipo-dir-b` con el estilo de los anteriores.

## Entrega

Para y espera revisión del dueño con: capturas full de las dos pantallas, resumen de
verificación y lista de pendientes marcados. Tras este lote quedan noticias + ficha
de noticia + contacto + gracias + 404 (lote 3).
