---
code: "01"
title: "Diseño del backoffice B y prototipo local"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, diseno, prototipo]
affected_files:
  - prototypes/admin/index.html
  - prototypes/admin/style.css
  - prototypes/admin/app.js
  - prototypes/admin/README.md
  - prototypes/admin/verification.md
  - prototypes/admin/captures/
  - prototypes/admin/vendor/easymde/
  - prototypes/README.md
---

# Diseño del backoffice B y prototipo local

## Purpose

Fijar el contrato visual y de interacción del backoffice antes de implementar auth,
Firestore o Cloudinary. El prototipo aprobado es la referencia para las specs 02 a 08.

## Context

- La dirección **B · Casa de acogida** está aprobada y maquetada en `prototypes/web/`.
- El backoffice es una herramienta interna, no una pantalla pública.
- El usuario aprobó el prototipo el 2026-11-29.
- Todo se prueba en local. No hay Vercel, Firebase real ni Cloudinary real en esta fase.
- El prototipo usa datos reales del repositorio y muestras etiquetadas. No inventa
  personas, testimonios ni métricas.

## Proposed change

Prototipo estático en `prototypes/admin/` con:

- Login simulado, dashboard y navegación por `?screen=`.
- Gatos, noticias, equipo, recursos y usuarios.
- Roles Administración y Editora.
- Estados de vacío, carga, error, 403 y sesión caducada.
- Capturas a 390 y 1440, `verification.md` y revisión visual.

El diseño se adapta a B: crema, papel, granate, dorado, Montserrat, radios grandes y
botones píldora. La densidad es de herramienta: sidebar oscuro, tablas, formularios y
tarjetas de papel.

## Technical decision

- **Sidebar granate** como única banda oscura. Da orientación y mantiene el ancla de B
  sin convertir el panel en un tema oscuro.
- **Contenido crema y tarjetas de papel** para continuidad con la web y sesiones largas.
- **Montserrat 800** en títulos y **600** en etiquetas. Los títulos bajan de escala
  respecto a la web para que el panel sea denso.
- **Dorado escaso** en activo, foco y estados. Nunca texto dorado sobre crema.
- **Salvia y arcilla** como colores semánticos de estado, siempre con texto.
- **Acciones de tabla**: una línea alineada a la derecha en escritorio, tres botones
  iguales en móvil, sin subrayado al hover.
- **Editor EasyMDE 2.21.0**: markdown, barra propia de B, undo/redo, preview y guía
  rápida. Vendorizado para el prototipo, sin CDN ni Font Awesome.
- **Usuarios incluidos en 0.2.0**: tabla, invitación, roles, desactivación, revocación
  de sesiones y protección del último administrador.
- **Sin segundo frontend**: el admin real seguirá en Astro, en `/admin`.
- **Diales**: ENERGY 1, RHYTHM 2, MOTION 1.

## Affected files

- `prototypes/admin/index.html`
- `prototypes/admin/style.css`
- `prototypes/admin/app.js`
- `prototypes/admin/README.md`
- `prototypes/admin/verification.md`
- `prototypes/admin/captures/`
- `prototypes/admin/vendor/easymde/`
- `prototypes/README.md`

## Tests

- 12 pantallas a 390, 768 y 1440: 0 scroll horizontal, un `h1` visible.
- 0 IDs duplicados, 0 controles sin nombre, 0 campos sin etiqueta.
- Contraste AA en las combinaciones principales.
- Click-through de login, filtros, CRUD, roles, usuarios, estados y editor.
- Revisión visual delegada al modelo visor: PASS.
- Capturas en `prototypes/admin/captures/`.

## Acceptance criteria

- [x] Existe el prototipo local con las 12 pantallas y la barra de prototipo.
- [x] Usa el lenguaje visual de B y no parece un admin genérico.
- [x] Incluye gatos, noticias, equipo, recursos y usuarios.
- [x] El editor permite escribir, previsualizar, deshacer y rehacer.
- [x] Las acciones de tabla están alineadas en escritorio y móvil.
- [x] La editora no puede publicar, archivar ni gestionar usuarios.
- [x] Los estados vacío, carga, error, 403 y sesión están representados.
- [x] La verificación y las capturas están documentadas.

> Nota (2026-11-30): el prototipo ocultaba publicar a la editora. En la implementación real de
> 0.2.0 la editora puede publicar/despublicar y activar recursos; archivar y gestionar usuarios
> siguen reservados a administración.
