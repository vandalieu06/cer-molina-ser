---
code: "05"
title: "Política de privacidad pública"
project: "cer-molina-ser"
status: proposed
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, privacidad, legal]
affected_files:
  - src/pages/privacidad.astro
  - src/components/privacidad/ (nuevo)
  - src/components/Footer.astro
  - src/data/pages.ts
  - docs/setup-produccion.md
  - docs/privacidad-borrador.md
---

# 05 · Política de privacidad pública

## Purpose

Publicar `/privacidad` con el contenido de `docs/privacidad-borrador.md`, enlazada desde el pie,
sin inventar datos legales. Deja la plantilla lista para que CER complete NIF, domicilio, plazos y
proveedores, y refleja que el sitio no usa analítica ni cookies de seguimiento.

## Context

- `docs/privacidad-borrador.md` ya contiene las ocho secciones y los datos reales conocidos:
  responsable, datos tratados, base legal, conservación, proveedores, derechos, cookies y cambios.
- Faltan datos que solo CER puede aportar: NIF, domicilio completo, plazos de conservación, datos
  de socios y donaciones, proveedores adicionales y fecha de última actualización.
- La web actual no tiene página de privacidad y el pie no la enlaza.
- No hay analítica, ni cookies de publicidad, ni mapas embebidos. El formulario de contacto usa
  Web3Forms; adopción, voluntariado y socios usan Google Forms; el alojamiento será Vercel;
  Cloudinary sirve imágenes; Firebase gestiona el backoffice.
- La spec 03 elimina Google Fonts, así que el navegador no hace peticiones a Google para la
  tipografía. Reduce terceros y hay que reflejarlo.
- El backoffice usa una cookie técnica `__session` (HttpOnly, Secure, SameSite=Lax) solo para el
  personal autorizado.

## Proposed change

### 1. Página `/privacidad`

`src/pages/privacidad.astro`, estática, con `Layout` y un `h1` («Política de privacidad»). Se
portan las ocho secciones del borrador, en este orden:

1. Responsable del tratamiento.
2. Qué datos tratamos.
3. Para qué y con qué base legal.
4. Cuánto tiempo se conservan.
5. Quién más interviene.
6. Derechos de las personas.
7. Cookies.
8. Cambios en esta política.

Se añade una entradilla breve que explica el alcance (web pública y backoffice) y el correo de
contacto real.

### 2. Placeholders honestos en grid

Los `[COMPLETAR …]` del borrador **no se publican como corchetes**. Cada apartado con datos que
faltan se presenta como una rejilla de dos columnas (etiqueta y valor), con un componente
`PendingValue` reutilizable:

- NIF: `XXXXXXXX`.
- Domicilio: `XXXXXXXX`, Molina de Segura, Murcia.
- Plazos de conservación: «Pendiente de CER».
- Datos de socios y donaciones: «Pendiente de CER».
- Base legal de obligaciones legales: «Pendiente de CER».
- Proveedores adicionales: «Pendiente de CER».
- Última actualización: «Pendiente de CER».

Las X se usan para los identificadores y el domicilio; el resto lleva «Pendiente de CER». La rejilla
mantiene el ritmo visual del diseño B y deja claro qué falta, sin inventar números, direcciones,
plazos ni cláusulas. En pantallas pequeñas pasa a una columna.

### 3. Aviso de borrador

Mientras queden pendientes, la página muestra un aviso superior:

> Esta política está pendiente de revisión legal. Faltan datos de la asociación que CER debe
> completar antes de publicar la web definitiva.

El aviso y las marcas se controlan con una constante `PENDING_LEGAL = true`. Cuando CER complete el
texto, se cambia a `false` y desaparecen. Así no se olvida y no se publica como definitivo por
error.

### 4. Contenido que debe reflejar el estado real

- **Sin analítica ni cookies de seguimiento.** No hay Google Analytics, píxeles ni mapas.
- **Cookies técnicas:** la cookie de sesión del backoffice, solo para el personal autorizado, y las
  que Vercel pueda usar para el funcionamiento y la seguridad del alojamiento.
- **Formularios:** contacto con Web3Forms; adopción, voluntariado y socios con Google Forms.
- **Proveedores:** Vercel (alojamiento), Cloudinary (imágenes), Firebase y Google Cloud (base de
  datos y autenticación), Web3Forms y Google Forms.
- **Tipografía propia:** Montserrat se sirve desde el dominio, sin Google Fonts.
- **Derechos:** acceso, rectificación, supresión, oposición, limitación y portabilidad en
  `cermolinadesegura@gmail.com`; reclamación en la AEPD.

No se añade banner de cookies porque hoy no hay cookies no esenciales. Se documenta que, si se
añade analítica, habrá que añadir consentimiento y actualizar esta página.

### 5. Enlace en el pie

- `src/data/pages.ts` exporta `legalPages` (por ahora solo Privacidad) para no meterla en el menú
  principal.
- `Footer.astro` añade «Privacidad» en la columna de contacto o en la línea inferior, junto al
  copyright.
- Se elimina el texto de prototipo «Aviso legal: pendiente de redactar» cuando la página exista.
- El enlace usa `getPath("/privacidad")`.

### 6. Documentación

- `docs/setup-produccion.md`: la checklist de privacidad apunta a `/privacidad` y a los pendientes.
- `docs/privacidad-borrador.md`: nota superior que indica que la página ya existe en 0.3.0 y que el
  borrador sigue siendo la fuente para CER.

## Technical decision

- **Copiar el borrador, no reescribirlo:** el texto legal lo revisa CER; el código solo lo presenta
  y marca lo que falta.
- **Marcas visibles y no corchetes:** `[COMPLETAR]` parece un error de plantilla; «Pendiente de
  CER» es honesto y se ve en la revisión visual.
- **Constante `PENDING_LEGAL`:** permite quitar el aviso de un plumazo cuando CER complete el texto,
  sin buscar párrafos.
- **`legalPages` separado de `pages`:** el menú principal no se llena de enlaces legales.
- **Sin banner de cookies:** no hay cookies no esenciales; añadirlo sería ruido y un mal patrón.

## Affected files

- `src/pages/privacidad.astro` (nuevo).
- `src/components/privacidad/PendingValue.astro` (nuevo, o inline si no compensa).
- `src/components/Footer.astro`.
- `src/data/pages.ts` (`legalPages`).
- `docs/setup-produccion.md`, `docs/privacidad-borrador.md`.

## Tests

- `pnpm build` genera `dist/privacidad/index.html`.
- La página tiene un solo `h1` y las ocho secciones.
- No aparece el literal `[COMPLETAR` en el HTML generado.
- El pie enlaza a `/privacidad` en todas las páginas públicas.
- No se ha añadido ningún script de analítica ni cookie nueva.
- QA visual a 390, 768 y 1440: sin scroll horizontal y con el aviso legible.

## Acceptance criteria

- [ ] `/privacidad` existe y se puede leer completa.
- [ ] Los datos que faltan se muestran en grid como «Pendiente de CER» o `XXXXXXXX`, no
      inventados.
- [ ] El aviso de borrador es visible mientras `PENDING_LEGAL` sea `true`.
- [ ] El pie enlaza a la política en todas las páginas.
- [ ] La página refleja que no hay analítica ni cookies de seguimiento.
- [ ] No se ha inventado NIF, domicilio, plazos, importes ni proveedores.
- [ ] `pnpm astro check`, `pnpm test` y `pnpm build` en verde.

## Out of scope

- Redactar cláusulas nuevas o asesorar legalmente.
- Aviso legal, términos de uso y política de cookies separada mientras no haya cookies no
  esenciales.
- Banner de consentimiento.
- Completar los datos de CER: los aporta la asociación.
