---
code: "06"
title: "Paridad visual con el prototipo de la dirección B"
project: "cer-molina-ser"
status: "completed"
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, diseño, frontend, paridad]
affected_files:
  - src/styles/global.css
  - src/lib/public/images.ts
  - src/components/Header.astro
  - src/components/Footer.astro
  - src/components/ui/CatCard.astro
  - src/components/ui/SectionHead.astro
  - src/components/ui/Eyebrow.astro
  - src/components/home/
  - src/components/adopciones/
  - src/components/colonias-felinas/
  - src/components/contacto/
  - src/components/donaciones/
  - src/components/noticias/
  - src/components/recursos/
  - src/components/sobre-nosotros/
  - src/components/socios/
  - src/components/voluntariado/
  - src/assets/web/refugio.webp (nuevo)
  - src/assets/web/voluntariado-colonias.webp (nuevo)
  - src/pages/404.astro
  - src/pages/gracias.astro
---

# 06 · Paridad visual con el prototipo de la dirección B

## Purpose

Cerrar las diferencias visuales entre la web pública ya implementada y el prototipo aprobado
`prototypes/web/`, pantalla por pantalla, sin cambiar el contenido real ni las decisiones de la
spec 03 (datos de Firestore, noticias, adoptados, estados vacíos y privacidad).

## Context

La spec 03 portó la dirección B, pero la revisión a 1440 y 390 contra el prototipo revela
diferencias sistémicas:

1. **Cabecera**: el nombre de la marca se parte en tres líneas, el logo mide 44 px y la
   navegación va a 13 px, por lo que no cabe y empuja el bloque. El prototipo usa 42/48 px de
   logo, 17 px de nombre, 9.5 px de subtítulo y 11.5–12 px de navegación en una sola línea.
2. **Fotos de gatos**: Firestore guarda el cartel completo de cada ficha (nombre, edad,
   «EN ADOPCIÓN» impresos). El prototipo usa un recorte centrado en el gato. El resultado actual
   muestra carteles dentro de las tarjetas, el hero, las fichas y los círculos de adoptados.
3. **Tarjeta de gato**: el prototipo tiene nombre a 26–27 px, flecha circular, línea
   «Macho · 1 año», carácter a 15 px y píldora dorada «Caso especial». La implementación tenía
   nombre a 18 px, edad al lado, sin flecha, sin meta y sin caso especial.
4. **Cabeceras de sección**: el prototipo usa `h2` de `clamp(1.9rem, 3.9vw, 3rem)`, eyebrow de
   10.5 px con raya dorada y enlace «VER MÁS» en mayúsculas de 12 px. La implementación usaba
   36 px, eyebrow sin raya y enlace en caja baja.
5. **Hero de página**: cada página monta su propio hero con proporciones distintas. Unas usan
   foto 4:5 y otras no tienen foto (voluntariado, recursos); donaciones usa un cartel de gato en
   lugar de la foto real de refugio. El prototipo usa foto 4:5 con la tarjeta solapada 78 px.
6. **Adoptados**: el prototipo muestra 10 retratos de 92–104 px en una fila con «Ya en casa»; la
   implementación muestra 8, con etiqueta «Adoptado» y una fila extra de recuento.
7. **Noticias**: el prototipo usa un raíl de 4 tarjetas con flechas; la implementación usa una
   rejilla de 3 columnas que deja la cuarta tarjeta huérfana.
8. **404 y gracias**: la tarjeta del 404 va centrada en el prototipo y a la izquierda en la
   implementación; la de gracias es más estrecha y parte el titular en dos líneas.
9. **Equipo**: faltan las tarjetas de roles con huecos «Pendiente de CER» del prototipo.
10. **Recursos**: falta la quinta tarjeta y la foto del hero; el título de la sección no coincide.
11. **Donaciones**: las tarjetas de material, apadrinamiento y empresas quedaban fuera de la banda
    blanca de «Formas de donar», provocando un corte de color seco.
12. **Entradas**: solo la portada y alguna sección tenían reveals; el resto de páginas aparecía
    de golpe, sin la entrada suave del prototipo.

## Proposed change

- **Helper de imagen de gato** (`src/lib/public/images.ts`): `catImage()` y `catSrcSet()`
  aplican un recorte relativo de Cloudinary centrado en el gato
  (`c_crop,w_0.46,h_0.46,x_0.26,y_0.11`) antes del `c_fill`. Su sustituye en tarjetas, heroes,
  fichas, círculos de adoptados y demás usos de `mainImage`. No se toca la imagen completa para
  descargas ni para el backoffice.
- **Cabecera**: alturas 72/80 px, logo 42/48 px, marca en una línea, navegación 11.5/12 px con
  padding de 6/8 px, borde inferior solo al hacer scroll.
- **Tarjeta de gato**: se reescribe con la estructura y escala del prototipo, conservando las
  variantes `showStatus` y `showCharacter` que usan adoptados y memoria.
- **Cabeceras de sección y eyebrow**: escala, raya dorada y enlace en mayúsculas del prototipo.
- **Hero de página**: proporciones 4:5, solape de 78 px, paddings 48/46/40 y título a
  `clamp(3rem, 4.7vw, 4.55rem)`; se añaden las fotos reales de voluntariado y recursos y se
  corrige la de donaciones.
- **Portada**: 4 tarjetas destacadas en rejilla a partir de 900 px, 10 retratos de adoptados,
  cifras y CTA alineados con el prototipo.
- **Noticias**: raíl de 4 tarjetas con flechas y tarjetas sin extracto, como el prototipo.
- **404/gracias/equipo/recursos**: composición y copy visual del prototipo, manteniendo los datos
  y estados reales.
- **Donaciones**: «Otras formas de ayudar» comparte la banda `paper` de «Formas de donar» y el
  borde de cierre pasa al final del bloque, como en el prototipo.
- **Entradas**: el Layout marca automáticamente cada bloque directo de `<main>` sin reveals
  propios y los observa con el mismo `IntersectionObserver`. Los componentes principales
  (`SectionHead`, heroes, tarjetas, paneles, grids y cierres) llevan `data-reveal`; los grupos
  repetidos usan `data-stagger`, que reparte `--delay` de 0 a 300 ms como en el prototipo.
  Respeta `prefers-reduced-motion` y no oculta nada sin JS.
- **Navegación**: `ClientRouter` de `astro:transitions` con la pantalla anterior oculta al
  instante y la nueva entrando en 240 ms con 10 px de desplazamiento. La cabecera y el pie usan
  `transition:persist`, así que no se funden con el contenido y el estado activo del menú se
  actualiza en `astro:page-load`. Los scripts de menú, filtros, raíl de noticias y copiar IBAN se
  reenganchan en `astro:page-load`; el menú móvil se cierra en `astro:before-swap`.
- **Contadores**: `data-count` + `IntersectionObserver` global en el Layout. Las cifras 14/7/7/2
  de la portada y 14/103 de «Qué hace CER» cuentan de 0 al valor con easing cúbico en 900 ms al
  entrar en pantalla, como el prototipo, y respetan `prefers-reduced-motion`.
- **Donaciones**: «Transparencia» recupera su padding superior para no quedar pegado a la banda
  blanca anterior.

## Technical decision

El recorte se hace en Cloudinary con coordenadas relativas para no depender del tamaño del
archivo subido ni duplicar assets. Es una transformación de presentación: el cartel original
sigue intacto en Cloudinary y en el backoffice. Si una ficha no es un cartel, el recorte sigue
siendo un encuadre central razonable y se puede ajustar por gato más adelante.

## Tests

- `pnpm astro check` y `pnpm build` sin errores.
- `pnpm test`: 67 pruebas en verde.
- Capturas con `agent-browser` a 390, 768 y 1440 de las 15 pantallas contra el prototipo.
- Sin scroll horizontal a 390, 768 y 1440 en las 15 rutas.
- Los enlaces, formularios y estados vacíos siguen funcionando.

## Notas de cierre

Quedan diferencias deliberadas respecto al prototipo, ya previstas en la spec 03:

- La portada añade la banda de noticias recientes.
- El listado añade memoria y el CTA de adoptados.
- La ficha añade el CTA final a la galería completa.
- Voluntariado muestra documentos de ejemplo en desarrollo y pendientes en producción.
- Socios muestra la cuota como «Pendiente de CER» hasta que la asociación la confirme.
- Recursos publica los cuatro documentos reales de la sección; el quinto del prototipo
  (modelo de registro de colonia) no existe aún en Firestore.

## Acceptance criteria

- [x] Cabecera en una sola línea a 1440 y con marca completa a 390.
- [x] Tarjetas, heroes y círculos muestran al gato recortado, no el cartel.
- [x] Portada alineada con `?screen=portada` (hero, cifras, destacados, adoptados, CTA).
- [x] Listado y ficha alineados con `?screen=listado` y `?screen=ficha`.
- [x] Cómo adoptar, nosotros y donaciones alineados.
- [x] Colonias, voluntariado y socios alineados.
- [x] Recursos, noticias, noticia, contacto y gracias alineados.
- [x] 404 centrada y con la composición del prototipo.
- [x] Todas las páginas tienen entrada suave por bloques y navegación con fundido entre páginas.
- [x] Donaciones sin cortes de color secos y con padding superior en Transparencia.
- [x] Contadores animados y navegación con cabecera/pie persistentes, como el prototipo.
