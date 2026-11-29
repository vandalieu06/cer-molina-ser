---
code: "02"
title: "Auth, sesión y shell del backoffice en local"
project: "cer-molina-ser"
status: proposed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, auth, firebase]
affected_files:
  - astro.config.mjs
  - package.json
  - .env.example
  - src/env.d.ts
  - src/lib/firebase/admin.ts
  - src/lib/auth/session.ts
  - src/lib/auth/identity.ts
  - src/lib/auth/guard.ts
  - src/middleware.ts
  - src/layouts/AdminLayout.astro
  - src/components/admin/AdminShell.astro
  - src/components/admin/Sidebar.astro
  - src/components/admin/Topbar.astro
  - src/pages/admin/login.astro
  - src/pages/api/auth/login.ts
  - src/pages/api/auth/logout.ts
  - src/pages/admin/index.astro
  - scripts/create-user.ts
---

# Auth, sesión y shell del backoffice en local

## Purpose

Tener un backoffice local protegido, con login real contra Firebase Auth y un shell B
reutilizable por las specs de contenido. No se despliega nada en esta fase.

## Context

- El proyecto Firebase de desarrollo ya existe: `cer-molina-de-segura-dev`.
- El backoffice vive en `/admin` y solo se renderiza bajo demanda.
- No se usará el SDK cliente de Firebase ni Astro Sessions.
- El build local usará `@astrojs/node`; Vercel se pospone a 0.3.0.
- El rol se guarda en `users/{uid}` y es la fuente de verdad de autorización.

## Proposed change

1. Añadir `firebase-admin`, `@astrojs/node` y las variables de entorno locales.
2. Inicializar Firebase Admin con una cuenta de servicio de desarrollo.
3. Implementar login por REST contra Identity Toolkit. El formulario hace POST a
   `/api/auth/login`, que crea una cookie `__session` HttpOnly.
4. Middleware que:
   - Lee y verifica `__session` con `verifySessionCookie(cookie, true)`.
   - Lee `users/{uid}` y comprueba que está activo.
   - Rellena `Astro.locals.user`.
   - Redirige `/admin/*` sin sesión a `/admin/login`.
   - No redirige rutas públicas.
5. Logout con POST, borrado de cookie y redirección al login.
6. `AdminLayout` y shell con sidebar, topbar, breadcrumb, cuenta y navegación del prototipo.
7. Script `create-user.ts` para crear la primera cuenta y su documento `users/{uid}`.
8. Todas las páginas de `src/pages/admin/**` con `export const prerender = false`.
9. Respuestas de admin con `Cache-Control: private, no-store`.

## Technical decision

- **Firebase Auth + Admin SDK**, no auth propia. La cuenta se crea desde administración.
- **Cookie `__session`** de 7 días, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`.
- **Sin SDK cliente**: el login por REST evita enviar configuración Firebase al navegador.
- **Sin Astro Sessions**: no hay driver externo y la cookie de Firebase cubre el caso.
- **`users/{uid}` autoritativo**: el rol se lee en cada petición de admin. Tráfico mínimo.
- **Sin registro público**: si alguien crea una cuenta por REST, no tiene documento y no entra.
- **`@astrojs/node`** en local para validar `build` y `preview`; el adaptador de Vercel
  se añadirá en 0.3.0.
- **No se toca la web pública** ni su diseño.

## Affected files

- `astro.config.mjs`: adaptador Node local, `session: false`, `checkOrigin`.
- `package.json`: `firebase-admin`, `@astrojs/node`, `tsx`.
- `.env.example`: variables de Firebase y Cloudinary.
- `src/lib/firebase/admin.ts`: app singleton, Firestore, Auth.
- `src/lib/auth/session.ts`: crear, verificar y borrar `__session`.
- `src/lib/auth/identity.ts`: `signInWithPassword` por REST.
- `src/lib/auth/guard.ts`: `requireUser`, `requireRole`.
- `src/middleware.ts`: sesión, roles y cabeceras.
- `src/layouts/AdminLayout.astro` y `src/components/admin/*`.
- `src/pages/admin/login.astro`, `src/pages/admin/index.astro`.
- `src/pages/api/auth/login.ts`, `src/pages/api/auth/logout.ts`.
- `scripts/create-user.ts`.

## Tests

- `pnpm dev` y login con un usuario de desarrollo creado por script.
- Cookie ausente: `/admin` redirige a `/admin/login`.
- Cookie válida: `/admin` responde 200 y muestra la cuenta.
- Cookie inválida o usuario desactivado: vuelve al login.
- Logout: borra la cookie y redirige.
- Editora: no ve archivar, publicar ni usuarios.
- `pnpm astro check` y `pnpm build` sin errores.
- No hay claves privadas en el bundle del navegador.

## Acceptance criteria

- [ ] Existe login real contra Firebase Auth en local.
- [ ] `__session` es HttpOnly, Secure y SameSite=Lax.
- [ ] `/admin/*` está protegido por middleware.
- [ ] `users/{uid}` decide el rol.
- [ ] La editora no puede publicar, archivar ni gestionar usuarios.
- [ ] El shell reproduce el prototipo aprobado y es responsive.
- [ ] La build local funciona con `@astrojs/node`.
- [ ] No se ha desplegado nada ni se ha tocado la web pública.
