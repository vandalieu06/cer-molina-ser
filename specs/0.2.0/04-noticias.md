---
code: "04"
title: "Gestión de noticias y editor EasyMDE"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, noticias, markdown, easymde, cloudinary]
affected_files:
  - package.json
  - src/lib/content/schemas.ts
  - src/lib/content/posts.ts
  - src/lib/content/slug.ts
  - src/lib/admin/audit.ts
  - src/lib/admin/action-error.ts
  - src/lib/cloudinary/sign.ts
  - src/actions/posts.ts
  - src/actions/media.ts
  - src/actions/guard.ts
  - src/actions/index.ts
  - src/pages/admin/noticias/index.astro
  - src/pages/admin/noticias/nuevo.astro
  - src/pages/admin/noticias/[id].astro
  - src/components/admin/MarkdownEditor.astro
  - src/components/admin/PostForm.astro
  - src/components/admin/ImageUploader.astro
  - src/styles/admin.css
  - scripts/seed-content.ts
---

# Gestión de noticias y editor EasyMDE

## Purpose

Permitir crear y editar noticias desde el backoffice con un editor cómodo para personal
no técnico, manteniendo markdown como formato de contenido y sin tocar el blog público.

## Context

- Hoy hay cuatro entradas en `src/content/blog/` con frontmatter y markdown.
- El prototipo usa EasyMDE 2.21.0 vendorizado, barra B, undo/redo y guía rápida.
- La integración con la web pública se hará en 0.3.0.
- La entrada `ley-benestiar` se muestra como borrador en el prototipo para probar el estado.

## Proposed change

1. Instalar `easymde` desde pnpm y usarlo solo en la página del editor de noticias.
2. Esquema `posts/{id}`:
   - `title`, `slug`, `excerpt`, `tag`, `date`, `content`, `cover`, `coverAlt`,
     `published`, `authorUid`, `authorName`, `createdAt`, `updatedAt`.
3. Etiquetas: Campaña, Éxito, Adopción, Legal, Voluntariado, Eventos.
4. Listado `/admin/noticias` con filtros Todas, Publicadas, Borradores y búsqueda.
5. Editor con:
   - Título, slug, extracto, etiqueta, fecha y portada 16:9.
   - EasyMDE con barra B: undo, redo, negrita, cursiva, H2, lista, enlace e imagen.
   - Pestañas Escribir y Vista previa.
   - Contador de palabras.
   - Guía rápida en español para personal no técnico.
   - Borrador o publicado y vista previa B de la tarjeta.
6. Subida de portada a Cloudinary con el mismo flujo firmado de 03.
7. Seed de las cuatro entradas actuales conservando sus slugs. El seed las deja
   publicadas, que es el estado real del blog; los borradores se prueban editando.
8. Render markdown con `markdown-it` y `html: false` en el admin y en 0.3.0.
9. Auditoría de create, update y archive.

## Technical decision

- **EasyMDE** por ser vanilla, MIT, activo, ~107 KB gzip, con toolbar, preview, undo/redo
  y autosave. No añade React.
- **Markdown como fuente de verdad**. El contenido sigue siendo portable y el render
  público no cambia de modelo.
- **Barra propia de B**, `toolbar: false`, `autoDownloadFontAwesome: false` y
  `status: false`. Sin Font Awesome ni CDN.
- **CodeMirror** solo en el admin; la web pública no carga EasyMDE.
- **`markdown-it` con `html: false`** para que el HTML crudo no se ejecute.
- **Validación**: no se publica sin título, slug, etiqueta, fecha, contenido y portada.
- **No se toca el blog público** en 0.2.0. La tarjeta y la ficha se conectan en 0.3.0.
- **TipTap simple editor no se usa**: requiere React y cambia el modelo de contenido.
  Queda como alternativa WYSIWYG futura, junto a Quill 2.

## Affected files

- `package.json`: `easymde`.
- `src/lib/content/schemas.ts`: esquema Post.
- `src/lib/content/posts.ts`: list/get y mapeo.
- `src/lib/content/markdown.ts`: render seguro con markdown-it.
- `src/actions/posts.ts`: CRUD y archivo.
- `src/pages/admin/noticias/*.astro`.
- `src/components/admin/MarkdownEditor.astro`.
- `src/components/admin/ImageUploader.astro`.
- `scripts/seed-content.ts`.
- `src/lib/admin/audit.ts`.

## Tests

- EasyMDE se inicializa, escribe y sincroniza el valor con el formulario.
- Undo y redo funcionan desde la barra y con teclado.
- Vista previa renderiza párrafos, listas, títulos y enlaces.
- `html: false` escapa un `<script>` introducido en el contenido.
- No se puede publicar sin contenido o portada.
- Slug único y conservado en las cuatro entradas actuales.
- Editora guarda borradores y puede publicar o despublicar; no archiva.
- `pnpm astro check` y `pnpm build`.

## Acceptance criteria

- [x] Se puede crear una noticia con título, portada y contenido.
- [x] Se puede guardar como borrador y publicar después.
- [x] EasyMDE funciona con la barra B y undo/redo.
- [x] La guía rápida está visible y es útil para personal no técnico.
- [x] La vista previa B muestra la tarjeta actualizada.
- [x] El markdown crudo no ejecuta HTML.
- [x] La web pública no ha cambiado.
