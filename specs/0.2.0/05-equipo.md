---
code: "05"
title: "Gestión de miembros del equipo"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, equipo, cloudinary]
affected_files:
  - src/lib/content/schemas.ts
  - src/lib/content/team.ts
  - src/lib/admin/audit.ts
  - src/lib/admin/action-error.ts
  - src/actions/team.ts
  - src/actions/index.ts
  - src/pages/admin/equipo/index.astro
  - src/pages/admin/equipo/nuevo.astro
  - src/pages/admin/equipo/[id].astro
  - src/components/admin/TeamForm.astro
  - src/components/admin/ImageUploader.astro
  - src/components/admin/StatusBadge.astro
  - src/styles/admin.css
  - scripts/seed-content.ts
---

# Gestión de miembros del equipo

## Purpose

Permitir gestionar los roles y las personas del equipo desde el backoffice, dejando
preparada la sección pública de B sin tocar la web actual.

## Context

- La web actual muestra tres nombres inventados en `src/components/sobre-nosotros/Equipo.astro`.
- El prototipo B define diez roles reales, con nombres y fotos pendientes de CER.
- La sustitución pública de esos nombres se hará en 0.3.0, por decisión del usuario.
- El backoffice no debe importar los tres nombres falsos.

## Proposed change

1. Colección `team/{id}`:
   - `name` opcional, `role` obligatorio, `bio` opcional, `photo` opcional,
     `alt`, `published`, `order`, `createdAt`, `updatedAt`.
2. Los diez roles de B como seed, con nombre y foto vacíos y estado pendiente:
   Coordinación, Alimentación de colonias, Capturas y traslados, Adopciones,
   Casas de acogida, Carnets de alimentador, Redes sociales, Eventos y mercadillos,
   Documentación y censos, Formación de voluntariado.
3. Listado `/admin/equipo` con filtros Todos, Con nombre y Pendientes.
4. Editor con nombre, rol, bio corta, foto 1:1, alt, orden y publicado.
5. Vista previa B de la tarjeta de equipo.
6. Si no hay nombre o foto, la tarjeta pública muestra `Pendiente de CER`.
7. Archivar con confirmación y auditoría.
8. No se modifica `Equipo.astro` en 0.2.0. La deuda de los nombres inventados queda
   registrada para 0.3.0.

## Technical decision

- **Nombre y foto opcionales**: el rol es el dato que sostiene la sección.
- **Seed sin nombres**: no se fabrican personas. La primera foto de ejemplo se mantiene
  marcada como ejemplo hasta que CER facilite una real.
- **Foto 1:1 en Cloudinary**, con transformación `c_fill,ar_1:1,g_auto`.
- **Estado derivado**: borrador si no está publicado, pendiente si falta nombre,
  publicado si hay nombre.
- **Archivar, no borrar**.
- **Sin ruta pública de equipo** hasta 0.3.0.
- **La web actual sigue igual** en 0.2.0.

## Affected files

- `src/lib/content/schemas.ts`: esquema Team.
- `src/lib/content/team.ts`: list/get y mapeo.
- `src/actions/team.ts`: CRUD y archivo.
- `src/pages/admin/equipo/*.astro`.
- `src/components/admin/ImageUploader.astro`.
- `src/lib/admin/audit.ts`.
- `scripts/seed-content.ts`.

## Tests

- El esquema exige rol y acepta nombre o foto vacíos.
- Seed de los diez roles sin nombres inventados.
- CRUD completo en Firestore de desarrollo.
- Estado pendiente con nombre vacío y publicado con nombre.
- Subida de foto 1:1 y alt.
- Editora puede editar; no archiva.
- `pnpm astro check` y `pnpm build`.

## Acceptance criteria

- [x] El listado muestra los diez roles reales.
- [x] Se puede añadir nombre, foto, bio y orden.
- [x] La tarjeta muestra Pendiente de CER cuando faltan datos.
- [x] No se ha importado ningún nombre inventado.
- [x] La web pública no ha cambiado.
- [x] La deuda de los tres nombres falsos queda anotada para 0.3.0.
