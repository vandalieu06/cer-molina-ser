---
code: "07"
title: "Usuarios, roles e invitaciones"
project: "cer-molina-ser"
status: completed
version: "0.2.0"
date: 2026-11-29
tags: [spec, sdd, admin, usuarios, auth, roles]
affected_files:
  - src/lib/content/schemas.ts
  - src/lib/auth/users.ts
  - src/lib/auth/guard.ts
  - src/lib/admin/audit.ts
  - src/lib/admin/action-error.ts
  - src/actions/users.ts
  - src/actions/guard.ts
  - src/actions/index.ts
  - src/pages/admin/usuarios/index.astro
  - src/pages/admin/usuarios/[uid].astro
  - src/components/admin/DataTable.astro
  - src/styles/admin.css
  - scripts/create-user.ts
---

# Usuarios, roles e invitaciones

## Purpose

Cerrar la gestión de cuentas del backoffice: invitar, cambiar rol, desactivar y revocar
sesiones. Solo administración puede hacerlo.

## Context

- Firebase Auth gestiona las cuentas. No hay registro público.
- El rol se guarda en `users/{uid}` y es la fuente de verdad.
- El prototipo incluye dos cuentas de ejemplo, marcadas como tales.
- El último administrador no puede degradarse ni desactivarse.
- La editora no puede acceder a esta pantalla.

## Proposed change

1. Esquema `users/{uid}`:
   - `email`, `displayName`, `role` (`admin` o `editor`), `active`,
     `createdAt`, `updatedAt`, `lastLoginAt`.
2. Listado `/admin/usuarios` con correo, rol, estado y acciones.
3. Invitación:
   - Formulario con correo y rol.
   - Admin SDK crea el usuario y genera un enlace de restablecimiento o contraseña temporal.
   - Se crea el documento `users/{uid}` con el rol elegido.
   - Si el correo ya existe, se rechaza.
4. Cambio de rol:
   - Selector inline.
   - Se actualiza `users/{uid}`.
   - Se revocan los tokens de refresco para forzar el nuevo rol.
5. Desactivar:
   - `active: false` y `revokeRefreshTokens`.
   - `verifySessionCookie(cookie, true)` detecta la revocación.
6. Revocar sesiones: `revokeRefreshTokens(uid)` sin cambiar el rol.
7. Protección del último administrador:
   - No se puede degradar ni desactivar la única cuenta admin activa.
   - La UI lo comunica y el servidor lo vuelve a comprobar.
8. La editora recibe 403 en `/admin/usuarios` y no ve el enlace.
9. Auditoría de invitación, cambio de rol, desactivación y revocación.

## Technical decision

- **Firebase Auth Admin** para crear cuentas y revocar tokens.
- **`users/{uid}` autoritativo**, no custom claims. El rol se lee en cada petición y
  no queda obsoleto hasta el siguiente login.
- **Sin auto-registro**: una cuenta sin documento no tiene acceso.
- **Sin eliminación de cuentas** en 0.2.0. Se desactivan para conservar la trazabilidad.
- **Invitación por enlace de Firebase** o contraseña temporal, nunca por email propio.
- **Rate limit** básico en el endpoint de login y errores genéricos para no revelar
  si el correo existe.
- **No se toca la web pública**.

## Affected files

- `src/lib/content/schemas.ts`: esquema User.
- `src/lib/auth/users.ts`: crear, listar, cambiar rol, desactivar.
- `src/lib/auth/guard.ts`: `requireAdmin` y protección del último admin.
- `src/actions/users.ts`: invitación, rol, estado y revocación.
- `src/pages/admin/usuarios/*.astro`.
- `src/components/admin/DataTable.astro`.
- `scripts/create-user.ts`.
- `src/lib/admin/audit.ts`.

## Tests

- Invitación crea usuario de Auth y documento `users/{uid}`.
- Correo duplicado se rechaza.
- Cambio de rol actualiza Firestore y revoca tokens.
- Desactivar impide el siguiente acceso.
- Revocar sesiones invalida la cookie existente con `checkRevoked`.
- El último admin no puede degradarse ni desactivarse.
- Editora recibe 403 y no ve el enlace.
- No se filtran mensajes que revelen si un correo existe.
- `pnpm astro check` y `pnpm build`.

## Acceptance criteria

- [x] Administración puede invitar, cambiar rol y desactivar cuentas.
- [x] El último administrador está protegido en UI y servidor.
- [x] La editora no puede entrar en Usuarios.
- [x] Las cuentas desactivadas pierden la sesión.
- [x] No hay registro público ni auto-creación de usuarios.
- [x] Todo queda auditado.
- [x] La web pública no ha cambiado.
