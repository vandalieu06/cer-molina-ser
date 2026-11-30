---
code: "03"
title: "Gestión de gatos en el backoffice"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, gatos, firestore, cloudinary]
affected_files:
  - src/lib/content/schemas.ts
  - src/lib/content/cats.ts
  - src/lib/content/slug.ts
  - src/lib/cloudinary/sign.ts
  - src/lib/admin/audit.ts
  - src/lib/admin/nav.ts
  - src/lib/admin/action-error.ts
  - src/actions/cats.ts
  - src/actions/media.ts
  - src/actions/guard.ts
  - src/actions/index.ts
  - src/pages/admin/gatos/index.astro
  - src/pages/admin/gatos/nuevo.astro
  - src/pages/admin/gatos/[id].astro
  - src/components/admin/CatForm.astro
  - src/components/admin/DataTable.astro
  - src/components/admin/ImageUploader.astro
  - src/components/admin/StatusBadge.astro
  - src/styles/admin.css
  - scripts/seed-content.ts
---

# Gestión de gatos en el backoffice

## Purpose

Permitir crear, editar, publicar, despublicar y archivar fichas de gatos desde el panel,
con imagen en Cloudinary y vista previa B. La web pública no se modifica en 0.2.0.

## Context

- La web actual descubre gatos por carpetas en `src/assets/fichas_gatos/`.
- El prototipo B tiene 14 gatos en adopción, 103 adoptados y 1 en memoria.
- La integración pública de la galería y la ficha se hará en 0.3.0.
- Cloudinary es la única opción de media: Firebase Storage exige Blaze.

## Proposed change

1. Colección `cats/{id}` con esquema Zod y campos:
   - `name`, `slug`, `status`, `sex`, `age`, `color`, `character`.
   - `note`, `description`, `mainImage`, `gallery`, `alt`, `featured`,
     `published`, `order`, `createdAt`, `updatedAt`.
2. Tipos de estado: `available`, `adopted`, `foster`, `memory`.
3. Listado `/admin/gatos` con filtros por estado, búsqueda, sexo y acciones alineadas.
4. Editor `/admin/gatos/nuevo` y `/admin/gatos/[id]` con:
   - Identidad, historia, foto principal 4:5 y galería de hasta 4 fotos.
   - Estado, publicado, destacado y orden.
   - Vista previa B de la ficha.
   - Archivar con confirmación.
5. Subida directa a Cloudinary:
   - El navegador redimensiona a 1600 px y comprime antes de subir.
   - Pide firma a una Action protegida.
   - Guarda `public_id`, URL, dimensiones y alt.
   - El admin muestra miniaturas con `c_fill,w_96,h_96,f_auto,q_auto`.
6. Seed `scripts/seed-content.ts`:
   - Importa las 118 fichas reales: 14 en adopción de `prototypes/data/cats.json`,
     103 adoptados y Ernes en memoria desde las imágenes del repositorio.
   - Los nombres de adoptados y memoria salen del nombre del archivo, con el mismo
     criterio que la galería pública. Sin nombres inventados.
   - Sube las imágenes WebP a Cloudinary con `public_id` determinista
     (`dev/cer-molina-segura/cats/<slug>`) y crea los documentos.
   - El seed es idempotente: no duplica assets ni sobrescribe fichas ya editadas
     salvo con `--update`. El slug duplicado `noa` se resuelve como `noa-adoptada`.
7. Vista previa de la ficha B dentro del admin. Sin ruta pública nueva.
8. Auditoría mínima en `audit/` para create, update y archive.

## Technical decision

- **Cloudinary firmado y subida directa** para no pasar archivos por el servidor. La cuenta usa
  dynamic folders: se firman `folder` y `public_id` por separado para que el asset quede en la
  carpeta real `dev/cer-molina-segura/<scope>`.
- **Firestore Admin** en el servidor. Reglas de cliente en deny total.
- **Slug estable**: se puede cambiar, pero la URL pública llegará en 0.3.0.
- **Archivar, no borrar**: la ficha se conserva y se puede restaurar en una fase posterior.
- **Vista previa local**: no se crea `/adopciones/gatos/[slug]` hasta la B pública.
- **Sin borrar assets de Cloudinary** al archivar; limpieza posterior.
- **Acciones de tabla** con la alineación aprobada en 01.
- **La web actual sigue leyendo assets locales**. No se toca su galería.

## Affected files

- `src/lib/content/schemas.ts`: esquema Cat.
- `src/lib/content/cats.ts`: list/get y mapeo Firestore.
- `src/lib/cloudinary/sign.ts`: firma de subida.
- `src/actions/cats.ts`: crear, actualizar, archivar y firmar.
- `src/pages/admin/gatos/*.astro`.
- `src/components/admin/DataTable.astro`, `ImageUploader.astro`, `StatusBadge.astro`.
- `src/lib/admin/audit.ts`.
- `scripts/seed-content.ts`.

## Tests

- Esquema acepta un gato válido y rechaza nombre o slug vacíos.
- Slug único y normalizado.
- CRUD completo en Firestore de desarrollo.
- Subida a Cloudinary con firma válida y rechazo de carpetas no permitidas.
- Cambio de estado mueve la ficha de sección en el admin.
- Editora puede editar y guardar; no archiva.
- Vista previa B muestra nombre, foto, sexo, edad y carácter.
- `pnpm astro check` y `pnpm build`.

## Acceptance criteria

- [x] Se puede crear un gato con foto y verlo en el listado del admin.
- [x] Se puede editar, publicar, despublicar y archivar.
- [x] La imagen se sube a Cloudinary con firma y sin exponer el secreto.
- [x] La vista previa B se actualiza con los datos del formulario.
- [x] La editora no puede archivar.
- [x] Las 118 fichas reales se pueden sembrar sin nombres inventados (14 con metadatos de `cats.json`).
- [x] La web pública no ha cambiado.
