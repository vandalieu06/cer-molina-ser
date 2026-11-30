---
code: "06"
title: "Gestión de recursos y documentación"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, recursos, documentacion]
affected_files:
  - src/lib/content/schemas.ts
  - src/lib/content/resources.ts
  - src/lib/admin/audit.ts
  - src/lib/admin/action-error.ts
  - src/actions/resources.ts
  - src/actions/index.ts
  - src/pages/admin/recursos/index.astro
  - src/pages/admin/recursos/nuevo.astro
  - src/pages/admin/recursos/[id].astro
  - src/components/admin/ResourceForm.astro
  - src/components/admin/DataTable.astro
  - src/components/admin/StatusBadge.astro
  - src/styles/admin.css
  - scripts/seed-content.ts
---

# Gestión de recursos y documentación

## Purpose

Gestionar los documentos de Recursos y de Voluntariado desde el backoffice. Son enlaces
externos, sin subida de PDF ni firma digital.

## Context

- `ListaRecursos.astro` y `Descargas.astro` tienen cuatro y tres documentos de ejemplo.
- Todos los enlaces actuales están vacíos (`href="#"`).
- El usuario confirmó que los PDFs se enlazan a mano y las firmas llegan por correo.
- La web pública no se conecta hasta 0.3.0.

## Proposed change

1. Colección `resources/{id}`:
   - `section`: `recursos` o `voluntariado`.
   - `title`, `description`, `url`, `icon`, `active`, `order`,
     `createdAt`, `updatedAt`.
2. Iconos permitidos: libro, documento, aviso legal, acuerdo, protocolo, descarga,
   cuidados y salud. Validación por lista blanca.
3. Listado `/admin/recursos` con pestañas Recursos y Voluntariado, búsqueda y acciones.
4. Editor con título, descripción, sección, icono, URL externa, activo y orden.
5. Validación de URL `http` o `https`. Si no hay URL, se muestra como enlace pendiente.
6. Seed de los siete documentos actuales, con URL vacía y estado pendiente.
7. Vista previa B de la fila pública.
8. Archivar con confirmación y auditoría.

## Technical decision

- **Solo enlaces externos**: no se suben archivos, no se firma nada y no se consume
  cuota de Cloudinary.
- **Sección en el mismo documento**: evita dos colecciones casi idénticas.
- **Icono como enum**: no se guardan nombres de componentes arbitrarios.
- **Activo controla la visibilidad pública**.
- **URL vacía permitida** para poder preparar el documento antes de recibir el enlace.
- **No se toca la web pública** en 0.2.0.

## Affected files

- `src/lib/content/schemas.ts`: esquema Resource.
- `src/lib/content/resources.ts`: list/get y mapeo.
- `src/actions/resources.ts`: CRUD y archivo.
- `src/pages/admin/recursos/*.astro`.
- `src/lib/admin/audit.ts`.
- `scripts/seed-content.ts`.

## Tests

- Esquema valida sección, icono y URL.
- Rechaza una URL que no sea http o https.
- CRUD completo en Firestore de desarrollo.
- Cambio de sección mueve el recurso de pestaña.
- Recurso inactivo no se muestra en la vista pública de 0.3.0.
- Editora puede editar; no archiva.
- `pnpm astro check` y `pnpm build`.

## Acceptance criteria

- [x] Se pueden gestionar Recursos y Voluntariado desde el mismo panel.
- [x] El enlace externo es editable y validado.
- [x] El icono se elige de una lista permitida.
- [x] Un recurso sin URL se muestra como pendiente.
- [x] Activar y desactivar funciona.
- [x] La web pública no ha cambiado.
