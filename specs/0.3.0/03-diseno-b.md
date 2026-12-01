---
code: "03"
title: "Diseño B · Casa de acogida en la web pública"
project: "cer-molina-ser"
status: in-progress
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, diseño, frontend]
affected_files:
  - src/styles/global.css
  - src/layouts/Layout.astro
  - src/components/Header.astro
  - src/components/Footer.astro
  - src/components/global/Link.astro
  - src/components/ui/ (nuevo)
  - src/components/icons/ (TikTok y ajustes)
  - src/components/home/
  - src/components/adopciones/
  - src/components/colonias-felinas/
  - src/components/contacto/
  - src/components/donaciones/
  - src/components/recursos/
  - src/components/sobre-nosotros/
  - src/components/socios/
  - src/components/voluntariado/
  - src/pages/index.astro
  - src/pages/404.astro
  - src/pages/adopciones/index.astro
  - src/pages/adopciones/gatos.astro
  - src/pages/adopciones/adoptados/index.astro
  - src/pages/adopciones/adoptados/pagina/[page].astro
  - src/pages/colonias-felinas.astro
  - src/pages/contacto.astro
  - src/pages/donaciones.astro
  - src/pages/gracias.astro
  - src/pages/noticias/index.astro
  - src/pages/noticias/[...slug].astro
  - src/pages/recursos.astro
  - src/pages/sobre-nosotros.astro
  - src/pages/socios.astro
  - src/pages/voluntariado.astro
  - src/data/pages.ts
  - public/fonts/ (nuevo)
  - public/robots.txt (nuevo)
---

# 03 · Diseño B · Casa de acogida en la web pública

## Purpose

Portar a Astro la dirección B aprobada (`prototypes/web/`, «Ha ganado la B») en todas las páginas
públicas existentes, más las nuevas de adopciones, usando los datos reales de la spec 02. Un solo
lenguaje visual, responsive real a 390, 768 y 1440, sin inventar contenido.

## Context

La dirección B está prototipada al completo: 15 pantallas y 404, verificadas a 390/768/1440 con
`agent-browser` (0 scroll horizontal, un `h1` por pantalla). El prototipo es desechable y no toca
`src/`, pero es la referencia de composición, no de CSS literal.

Rasgos que hay que conservar:

- Foto primero: fotos reales a sangre, tarjetas que se superponen a la foto.
- Crema `#f9f7f2`, papel `#fffdfa`, granate `#800000`, granate profundo `#4a0404`, dorado `#d4af37`
  usado como superficie con texto oscuro, nunca como texto sobre crema.
- Montserrat en todos los pesos, titulares con tracking negativo y `text-wrap: balance`.
- Radios grandes (20 y 28 px), botones píldora, sombras granate muy suaves.
- Una sola banda oscura por pantalla como ancla.
- Movimiento doméstico: reveals suaves, zoom contenido, nada que bloque el contenido sin JS.

Estado actual de `src/`: diseño antiguo, tokens mínimos en `global.css`, Header con menú
desplegable, Footer de cuatro columnas, páginas como envoltorios finos de componentes. Hay deuda de
copy real: `Services.astro` habla de «pasear perros» en una protectora felina.

## Proposed change

### 1. Tokens en `src/styles/global.css`

Se amplía `@theme` sin romper los tokens que usa el admin (`maroon-*`, `cream`, `gold`,
`neutral`). Nuevos:

```css
--color-paper: #fffdfa;
--color-soft: #f2ece2;
--color-soft-2: #e9dfd1;
--color-ink: #3d3833;
--color-muted: #5f574e;
--color-line: #e6dccd;
--color-line-strong: #d3c4b1;
--radius-card: 28px;
--radius-card-sm: 20px;
--shadow-soft: 0 12px 34px rgba(74, 4, 4, 0.07);
--shadow-card: 0 26px 64px rgba(74, 4, 4, 0.13);
--ease-domestic: cubic-bezier(0.16, 1, 0.3, 1);
```

Reglas base: `body` con `background: cream`, `color: ink`, `text-wrap: pretty`; `h1..h4` en
`deep` con tracking negativo; `img` con `height: auto`; `:focus-visible` con outline granate de
3 px; `::selection` dorado claro. Nada de `!important` salvo utilidades justificadas.

### 2. Montserrat autoalojada

Se copian los woff2 reales de `prototypes/web/assets/fonts/` (400, 500, 600, 700, 800, 900) a
`public/fonts/` y se declaran con `@font-face` y `font-display: swap`. Se elimina el `<link>` a
Google Fonts del Layout. Motivos: rendimiento, privacidad (sin peticiones a Google) y coherencia
con la política de privacidad. Se precargan 400 y 800.

### 3. Layout, Header y Footer (base compartida)

**`Layout.astro`**

- `<html lang="es">`, `meta viewport`, `theme-color`.
- `<title>{página} · CER Molina Segura</title>` y `description` con valor por defecto real.
- `canonical` con `Astro.site` y `getPath`, Open Graph (`og:title`, `og:description`, `og:image`
  opcional, `og:type`, `og:locale`) y `twitter:card`. Sin analítica.
- Skip link a `#main`, `<main id="main" tabindex="-1">`.
- Header, slot, Footer. `Astro.props` acepta `title`, `description`, `image`, `noindex` (solo para
  futuras páginas internas; `/admin` tiene su propio layout).

**`Header.astro`**

- Barra superior con logo real, nombre «CER Molina Segura» y subtítulo «Colonias felinas · Murcia».
- Navegación de escritorio con los 10 enlaces de `src/data/pages.ts`, estado activo por ruta
  normalizada, submenú de Adopciones con «Gatos en adopción», «Adoptados» y «Cómo adoptar».
- Menú móvil a pantalla completa, `aria-expanded`, `aria-controls`, cierre con Escape, foco
  devuelto al botón, bloqueo de scroll. Sin hover-only.
- Sticky con fondo translúcido y borde inferior al hacer scroll; sin saltos de altura.

**`Footer.astro`**

- Logo, descripción real, redes (Instagram, Facebook, TikTok con icono propio).
- Columnas «El sitio», «Cómo ayudar» y «Contacto» con email real y Molina de Segura.
- Enlaces a `/privacidad` (spec 05) y «Donar ahora».
- Se elimina cualquier texto de prototipo. Se elimina «Aviso legal: pendiente de redactar» cuando
  exista la página de privacidad.
- Sin dirección ni teléfono inventados; si CER no los ha dado, no se muestran.

**`src/components/ui/`** (base compartida, no la editan los subagentes):

- `Container.astro`: ancho máximo y gutters 20/32/48.
- `Eyebrow.astro`: etiqueta superior.
- `SectionHead.astro`: eyebrow + h2 + texto + enlace «ver más».
- `Button.astro`: variantes primaria, fantasma, outline oscuro, enlace; siempre `<a>` o `<button>`
  con tamaño mínimo 44 px.
- `Badge.astro`: píldora de estado.
- `CatCard.astro`: foto 4:5, nombre, edad, carácter, estado y enlace a la ficha.
- `Rail.astro`: raíl deslizable accesible con `role="region"`, `tabindex="0"` y etiqueta.
- `EmptyState.astro`: bloque honesto para secciones sin datos.
- `Pager.astro`: paginación estática anterior/siguiente y números.
- `Reveal.astro`: wrapper con `data-reveal`; el contenido es visible sin JS.

**Movimiento (`src/scripts/reveal.ts` o script inline del Layout):**

- `IntersectionObserver` añade `is-visible`; el CSS solo oculta `[data-reveal]` cuando
  `html.js` existe. Sin JS, todo visible.
- `prefers-reduced-motion: reduce` desactiva transiciones y desplazamientos.
- Sin librerías de animación.

### 4. Páginas

#### Grupo A · Portada y home

- **Inicio**: hero a dos columnas con foto real del gato destacado (`featured` o el primero
  disponible), etiqueta «En adopción» y enlace a su ficha. Cifras calculadas desde los datos
  (14 en adopción, 7 machos, 7 hembras, 2 gatitos), nunca escritas a mano. Raíl con los 14, banda
  de proceso en tres pasos, raíl de adoptados (8 + total real 103) y CTA final. Noticias recientes
  (3) al final.
- **`Notices`**: tarjetas de noticias con portada Cloudinary, etiqueta y fecha; sin `getCollection`.
- **`Services`**: se reescribe como banda de proceso y ayuda. Se corrige «pasear perros» por
  contenido felino real (voluntariado en colonias y refugio). No se inventan servicios.

#### Grupo B · Adopciones

- **`/adopciones`**: hero, proceso paso a paso, requisitos reales (contrato, microchip,
  esterilización, entrevista y visita), FAQ, CTA al formulario de Google y enlace a la galería.
- **`/adopciones/gatos`**: cabecera con contador real (14), filtros de sexo, edad y búsqueda por
  nombre, rejilla de 14 tarjetas, estado vacío con botón de reset, banda de memoria separada con
  Ernes (tratamiento distinto, no mezclado con adopciones) y enlace a adoptados.
- **`/adopciones/adoptados`** y **`/adopciones/adoptados/pagina/[page]`**: 103 gatos de 20 en 20,
  misma tarjeta, paginación estática, texto que explica que es historial y no adopción.
- **Ficha de gato**: ver spec 04.

Los filtros son progresivos: sin JS se ven los 14; con JS filtran en cliente por `data-sex`,
`data-age` y nombre, actualizan el contador con `aria-live` y muestran el estado vacío.

#### Grupo C · Resto

- **Noticias**: rejilla de 4 tarjetas con portada 16:9, etiqueta y fecha. Artículo con ancho de
  lectura, breadcrumb, portada, markdown renderizado y enlace de vuelta. Sin sidebar inventada.
- **Sobre nosotros**: historia real, tres valores, Método CER, qué hace la asociación y equipo
  (la ficha real de Jhonny con la imagen que ha aportado, y los huecos marcados «Pendiente de
  CER», sin fotos de stock).
- **Colonias felinas**: hero, qué es una colonia, método CER, cómo avisar y registro.
- **Voluntariado**: hero, tipos de voluntariado, compromiso y descargas. Descargas usa recursos
  públicos; en dev los que no tienen URL se rellenan con el PDF de ejemplo y una etiqueta
  «Documento de ejemplo». Sin la variable de desarrollo, muestra `EmptyState` («CER está
  preparando estos documentos»), sin nombres ni pesos inventados.
- **Socios**: hero, beneficios reales, cuota si CER la ha confirmado (hoy no), CTA al formulario
  de socios existente.
- **Donaciones**: hero, destino de las aportaciones, formas de donar reales, transparencia y FAQ.
  No se inventan cuentas, Bizum ni importes.
- **Recursos**: hero, listado de recursos activos con URL; en dev, los que faltan llevan el PDF de
  ejemplo con la etiqueta «Documento de ejemplo»; en producción, `EmptyState` honesto. La
  información legal solo se enlaza si existe.
- **Contacto**: hero, datos reales (email, Molina de Segura, redes) y formulario Web3Forms actual
  con estados de error y éxito. Sin dirección ni teléfono inventados.
- **Gracias**: confirmación y enlaces a inicio, gatos y redes.
- **404**: mensaje claro, buscador de secciones o enlaces a Inicio, Gatos y Contacto. Un `h1`.

### 5. Copy y contenido

- Español, sin em dash, sin signos de relleno, sin testimonios ni cifras inventadas.
- Las cifras salen de `select.ts` (`catStats`), no del prototipo.
- Lo que falte se marca «Pendiente de CER» o se omite; nunca se rellena con stock.
- Se conservan las URLs actuales. Las nuevas: `/adopciones/adoptados`,
  `/adopciones/adoptados/pagina/N` y `/adopciones/gatos/[slug]`.
- `src/data/pages.ts` añade «Adoptados» como hijo de Adopciones. El Header y el Footer lo leen de
  ahí.

### 6. `public/robots.txt`

```
User-agent: *
Allow: /
Disallow: /admin

Sitemap: <pendiente, no se inventa la URL>
```

Sin `Sitemap:` hasta que exista un sitemap real. El `noindex` de `/admin` se refuerza en
`vercel.json` (spec 01).

## Technical decision

- **Tailwind v4 con tokens, no copiar `style.css`:** el prototipo usa CSS artesanal de 1.429
  líneas con selectores de shell (`?screen=`). Portar ese CSS arrastraría el selector de pantallas.
  Se traduce la dirección a utilidades y tokens, con componentes pequeños.
- **Base compartida primero:** Layout, Header, Footer, UI y tokens los implementa el agente
  principal antes de repartir páginas. Evita conflictos y fija el lenguaje.
- **Reparto por archivos disjuntos:** A (home), B (adopciones), C (resto). Ningún subagente edita
  `ui/`, `Layout`, `Header`, `Footer` ni `global.css`; si necesita un cambio, lo reporta.
- **Sin framework de cliente:** filtros, menú y reveals con scripts pequeños y progresivos.
- **Montserrat autoalojada:** ya está en el prototipo, evita Google Fonts y mejora privacidad.
- **Sin animaciones que oculten contenido:** el estado inicial es visible; JS añade movimiento.

## Affected files

Los de la cabecera, agrupados por responsable:

- **Base (principal):** `global.css`, `Layout.astro`, `Header.astro`, `Footer.astro`,
  `global/Link.astro`, `ui/*`, `icons/*`, `data/pages.ts`, `public/fonts/*`, `public/robots.txt`.
- **Grupo A:** `components/home/*`, `pages/index.astro`.
- **Grupo B:** `components/adopciones/*`, `pages/adopciones/index.astro`,
  `pages/adopciones/gatos.astro`, `pages/adopciones/adoptados/*`.
- **Grupo C:** `components/noticias/*` (si se crea), `components/recursos/*`,
  `components/voluntariado/*`, `components/sobre-nosotros/*`, `components/colonias-felinas/*`,
  `components/socios/*`, `components/donaciones/*`, `components/contacto/*`,
  `pages/noticias/*`, `pages/recursos.astro`, `pages/voluntariado.astro`,
  `pages/sobre-nosotros.astro`, `pages/colonias-felinas.astro`, `pages/socios.astro`,
  `pages/donaciones.astro`, `pages/contacto.astro`, `pages/gracias.astro`, `pages/404.astro`.

## Tests

- `pnpm astro check`, `pnpm test` y `pnpm build` en verde.
- QA visual con `agent-browser` a 390, 768 y 1440 en todas las rutas:
  - 0 scroll horizontal (`scrollWidth <= clientWidth`).
  - Un solo `h1` visible.
  - Capturas por página y revisión con el modelo visor.
  - Menú móvil abre, cierra con Escape y no deja scroll bloqueado.
  - Filtros de la galería: sin JS se ven 14; con JS, filtro y reset.
  - Paginación de adoptados navega entre las 6 páginas.
- Accesibilidad mínima: alt en imágenes, foco visible, skip link, contraste AA, objetivos de 44 px.
- `prefers-reduced-motion` sin movimiento.
- Sin peticiones a `fonts.googleapis.com` ni `fonts.gstatic.com`.
- Enlaces internos con `getPath`, sin subpath y sin rutas escritas a mano.

## Acceptance criteria

- [ ] Todas las páginas públicas usan el lenguaje visual B (tokens, tipografía, tarjetas, bandas).
- [ ] 0 scroll horizontal a 390, 768 y 1440 en todas las rutas.
- [ ] Un `h1` visible por página y jerarquía de encabezados correcta.
- [ ] Header y Footer reales, sin textos de prototipo ni datos inventados.
- [ ] Montserrat se sirve desde el propio dominio.
- [ ] La home muestra cifras calculadas y enlaces reales.
- [ ] La galería muestra 14, filtra y separa la memoria; adoptados pagina 20 en 20.
- [ ] Recursos y voluntariado muestran el PDF de ejemplo con la etiqueta «Documento de ejemplo» en
      dev, y estado vacío cuando la variable de placeholders no está activa.
- [ ] Equipo sin nombres inventados; Jhonny aparece con su imagen y los huecos se marcan
      «Pendiente de CER».
- [ ] `robots.txt` bloquea `/admin`.
- [ ] QA visual corregido tras la revisión a los tres anchos.

## Out of scope

- Ficha pública de gato (spec 04) y privacidad (spec 05).
- Cambiar textos legales, cuentas bancarias, cuotas o datos de contacto que CER no haya dado.
- Analítica, cookies, mapas embebidos, buscador global y modo oscuro.
- Rediseñar el backoffice.
