---
code: "08"
title: "Cierre local, tests y documentación del backoffice"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, tests, documentacion, cierre]
affected_files:
  - package.json
  - vitest.config.ts
  - tests/
  - .github/workflows/ci.yml
  - scripts/backup-firestore.ts
  - docs/backoffice.md
  - docs/arquitectura.md
  - docs/next-setps.md
  - README.md
  - AGENTS.md
  - src/lib/auth/roles.ts
  - specs/0.2.0/00-changelog.md
---

# Cierre local, tests y documentación del backoffice

## Purpose

Cerrar 0.2.0 con tests, documentación viva y un runbook local reproducible. Sin Vercel
y sin tocar la web pública.

## Context

- 0.2.0 termina con gatos, noticias, equipo, recursos y usuarios funcionando en local.
- La web actual sigue en su diseño y su hosting.
- El prototipo aprobado está en `prototypes/admin/`.
- La build local usa `@astrojs/node`.
- Vercel, la caché pública y el rediseño B se abordan en 0.3.0.

## Proposed change

1. Añadir Vitest y los tests de:
   - Esquemas Zod de Cat, Post, Team, Resource y User.
   - Slugify y normalización de acentos.
   - Render markdown con `html: false`.
   - Reglas de rol y protección del último admin.
   - Mapeo de estados y agrupaciones.
2. Añadir `pnpm test` y `pnpm test:watch`.
3. Añadir un workflow de CI que ejecute `astro check`, `test` y `build` sin desplegar.
4. Crear `docs/backoffice.md` con:
   - Arquitectura local.
   - Variables de entorno.
   - Crear el primer usuario.
   - Invitar y desactivar cuentas.
   - Subida a Cloudinary.
   - Publicar y despublicar contenido.
   - Backup y restauración de Firestore de desarrollo.
   - Errores frecuentes.
5. Actualizar `docs/arquitectura.md` y `docs/next-setps.md` para que no hablen de
   Firebase Storage, ni de `output: hybrid`, ni de Vercel como si ya estuviera hecho.
6. Actualizar `README.md` y `AGENTS.md` con comandos, roles y estado real.
7. Anotar en el changelog el cierre de 0.2.0 y la deuda de 0.3.0:
   - Rediseño público B.
   - Ficha pública.
   - Conexión de datos.
   - Caché con tags.
   - Sustitución de los tres nombres inventados del equipo.
8. No se elimina GitHub Pages ni Docker en esta spec. Se decide en 0.3.0.

## Technical decision

- **Vitest** por velocidad y encaje con TypeScript, sin navegador.
- **Tests puros** de esquemas, slugs, markdown y permisos. El CRUD se valida manualmente
  contra el proyecto de desarrollo.
- **CI sin secretos**: typecheck y tests. La build con Firestore se prueba en local;
  en CI no se inyectan credenciales.
- **Documentación viva en `docs/`**, specs como contrato por versión.
- **Backups de desarrollo** con un script JSON fuera del repo, no en Git.
- **Sin despliegue**. La URL de Vercel no forma parte de 0.2.0.

## Affected files

- `package.json`: `vitest`, scripts.
- `vitest.config.ts`.
- `tests/*.test.ts`.
- `.github/workflows/ci.yml`.
- `docs/backoffice.md`.
- `docs/arquitectura.md`, `docs/next-setps.md`.
- `README.md`, `AGENTS.md`.
- `specs/0.2.0/00-changelog.md`.

## Tests

- `pnpm astro check` sin errores.
- `pnpm test` en verde.
- `pnpm build` local con `@astrojs/node`.
- `pnpm dev` permite el flujo completo de admin.
- El runbook se sigue desde cero con un proyecto de Firebase de desarrollo.
- No se commitean claves ni backups con datos personales.

## Acceptance criteria

- [x] Existe `pnpm test` y los tests cubren esquemas, slugs, markdown y permisos.
- [x] CI ejecuta check, test y build sin desplegar.
- [x] `docs/backoffice.md` permite montar el entorno local desde cero.
- [x] La documentación ya no describe Firebase Storage ni `output: hybrid`.
- [x] El changelog de 0.2.0 está cerrado.
- [x] La deuda de 0.3.0 está listada.
- [x] No se ha desplegado nada ni se ha tocado la web pública.
