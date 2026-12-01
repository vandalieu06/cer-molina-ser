---
code: "04"
title: "Ficha pública de gato"
project: "cer-molina-ser"
status: in-progress
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, adopciones, ficha]
affected_files:
  - src/pages/adopciones/gatos/[slug].astro
  - src/components/adopciones/ficha/ (nuevo)
  - src/components/ui/CatCard.astro
  - src/lib/public/select.ts
  - src/lib/public/images.ts
  - tests/public-select.test.ts
---

# 04 · Ficha pública de gato

## Purpose

Crear la página pública de cada gato en `/adopciones/gatos/[slug]`, generada en build desde los
datos públicos, con foto, estado, datos reales y una llamada a la acción coherente con su estado.
Es el destino de las tarjetas de la galería, de la home y de los enlaces compartidos.

## Context

- El Firestore dev tiene 118 gatos publicados: 14 `available`, 103 `adopted` y 1 `memory`.
- Los 14 en adopción tienen `mainImage`, `alt`, `sex`, `age`, `character` y, tres de ellos (Noa,
  Lila, Tarzán), `note` de caso especial. Ninguno tiene `color`, `description` ni galería.
- El prototipo B ya tiene una pantalla de ficha (`?screen=ficha&c=…`) con foto 4:5, píldora de
  estado, nombre, meta, carácter, aviso de caso especial, datos, CTA al formulario de Google y dos
  paneles: «Qué incluye la entrega» y «Lo que falta por publicar». Es la referencia visual.
- Hoy no existe ficha: la galería abre un lightbox con la imagen. La única URL de gato es la
  imagen suelta.
- El formulario real de adopción está en `src/data/links.ts` (`ADOPTION_FORM_URL`, Google Forms).

## Proposed change

### 1. Ruta y generación estática

`src/pages/adopciones/gatos/[slug].astro` con `getStaticPaths()` sobre **todos** los gatos
públicos (118), no solo los disponibles. Cada estado tiene ficha:

| Estado | Etiqueta | CTA principal |
| --- | --- | --- |
| `available` | En adopción | «Solicitar adopción» al Google Forms |
| `foster` | En acogida | Sin CTA de adopción; enlace a «Cómo adoptar» |
| `adopted` | Adoptado | Sin CTA; nota «Ya encontró familia» y enlace a adoptados |
| `memory` | En memoria | Sin CTA; nota de memoria y enlace a la galería |

Un slug desconocido cae en la 404 de Astro. El sync garantiza slugs únicos.

### 2. Composición

1. **Breadcrumb** Inicio / Gatos en adopción / Nombre.
2. **Escenario**: foto 4:5 a la izquierda (Cloudinary `c_fill,w_900,h_1125,f_auto,q_auto`) con
   píldora de estado; tarjeta a la derecha con:
   - `h1` con el nombre.
   - Meta `Macho · 1 año` (se omiten los campos vacíos).
   - Carácter como entradilla si existe.
   - Aviso «Caso especial» con `note` si existe.
   - `dl` con Sexo, Edad, Estado y Color (solo si hay dato).
   - CTA según estado + enlace secundario «Cómo adoptar».
   - Nota que explica que la solicitud se rellena en el formulario externo de CER.
3. **Descripción** y **galería** solo si existen. Hoy no hay, así que no se renderizan títulos
   vacíos. La galería, si aparece, enlaza a la imagen completa de Cloudinary en pestaña nueva, con
   `alt` propio; no se añade lightbox con JS.
4. **Panel «Qué incluye la entrega»** (solo `available`): contrato de adopción, microchip,
   compromiso de esterilización y entrevista/visita de pre-adopción. Es el texto real del
   prototipo y del proceso actual; no se añaden condiciones nuevas.
5. **Panel «Lo que falta por publicar»** (solo `available`): ficha médica, fecha de entrada y
   aportación económica, marcados «Pendiente de CER». No se inventan valores.
6. **Otros gatos que esperan**: raíl con hasta 6 gatos del mismo estado, excluyendo el actual. Si
   no hay, la sección no se renderiza.
7. **CTA final** a la galería completa.

### 3. Accesibilidad y metadatos

- Un solo `h1` (el nombre). El resto, `h2`/`h3`.
- `alt` de la foto: `cat.alt` si existe; si no, «`{nombre}`, `{estado}` en CER Molina Segura».
- Imagen principal con `fetchpriority="high"` y sin lazy; el resto, lazy.
- `canonical` con `getPath` y `Astro.site`.
- `title` por estado: «`{nombre}` · Gato en adopción en Molina de Segura» o «`{nombre}` · Adoptado
  en CER Molina Segura», etc.
- `description`: `character` si existe; si no, `description` recortada; si no, frase construida con
  nombre, sexo, edad y estado, sin inventar datos.
- Open Graph con `og:image` transformada (1200x630, `c_fill`) desde `mainImage.url`; `og:type`
  `article` no aplica, se usa `website`.
- Sin `noindex`: las fichas adoptadas y de memoria también pueden indexarse; son historial real.

### 4. Enlaces

- `CatCard` enlaza a `/adopciones/gatos/[slug]` con `getPath`.
- La home y el raíl de «otros gatos» usan la misma tarjeta.
- La galería deja de abrir el lightbox de la imagen y navega a la ficha.

## Technical decision

- **Ficha para los 118:** los adoptados y Ernes son contenido real y las tarjetas ya existen en los
  raíles. Tener ficha evita enlaces muertos y da contexto al historial.
- **CTA por estado:** un gato adoptado no debe mostrar «Solicitar adopción». El estado manda.
- **Sin lightbox nuevo:** la galería enlaza al original de Cloudinary. Menos JS y menos superficie
  de fallo; las galerías están vacías hoy.
- **Paneles honestos:** el prototipo muestra «Lo que falta por publicar»; se conserva para no
  inventar ficha médica, fecha de entrada ni aportación.
- **Metadatos calculados en `select.ts`:** `catPageTitle`, `catMetaDescription`, `relatedCats` y
  `catImageAlt` son funciones puras y testeables.

## Affected files

- `src/pages/adopciones/gatos/[slug].astro` (nuevo).
- `src/components/adopciones/ficha/FichaHero.astro`, `FichaFacts.astro`, `FichaPanels.astro`,
  `OtrosGatos.astro` (nuevos, o un único componente si el tamaño no lo justifica).
- `src/components/ui/CatCard.astro` (enlace a ficha).
- `src/lib/public/select.ts` (helpers de ficha).
- `src/lib/public/images.ts` (transformación 4:5 y 1200x630).
- `tests/public-select.test.ts` (casos de ficha).

## Tests

- `relatedCats`: excluye el gato actual, respeta el estado y corta en 6.
- `catPageTitle` y `catMetaDescription` para los cuatro estados y para gatos sin `character` ni
  `description`.
- `catImageAlt` con y sin `alt`.
- `pnpm build` genera una carpeta `dist/adopciones/gatos/<slug>/index.html` por cada gato público
  (118) y ninguna para archivados o no publicados.
- Humo visual a 390, 768 y 1440: foto, tarjeta, paneles y raíl sin scroll horizontal.
- Un gato `adopted` no muestra el CTA de adopción; uno `available` sí.

## Acceptance criteria

- [ ] `/adopciones/gatos/blas` (y las 117 restantes) existe y muestra los datos reales del gato.
- [ ] El estado se refleja en la etiqueta y en el CTA; los adoptados y la memoria no piden adopción.
- [ ] Los campos vacíos no dejan huecos ni títulos sin contenido.
- [ ] Noa, Lila y Tarzán muestran su aviso de caso especial.
- [ ] La ficha de Ernes se muestra como memoria y enlaza a la galería.
- [ ] Metadatos sociales y canonical correctos, con `og:image` de Cloudinary.
- [ ] Las tarjetas de home y galería llevan a la ficha.
- [ ] 0 scroll horizontal y un solo `h1` a 390, 768 y 1440.
- [ ] `pnpm astro check`, `pnpm test` y `pnpm build` en verde.

## Out of scope

- Formulario de adopción propio: se sigue usando Google Forms.
- Ficha médica, fecha de entrada, aportación económica y galería: se muestran solo si CER las
  publica.
- Comentarios, compartir con SDK de redes, favoritos y comparador.
