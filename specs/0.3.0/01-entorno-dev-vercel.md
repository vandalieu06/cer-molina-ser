---
code: "01"
title: "Entorno dev en Vercel con adaptador condicional"
project: "cer-molina-ser"
status: in-progress
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, vercel, deploy]
affected_files:
  - astro.config.mjs
  - package.json
  - pnpm-lock.yaml
  - vercel.json
  - src/utils/paths.ts
  - .env.example
  - .github/workflows/ci.yml
  - AGENTS.md
  - README.md
  - Dockerfile
  - docs/setup-produccion.md
  - docs/arquitectura.md
  - docs/backoffice.md
  - docs/next-setps.md
  - scripts/create-user.ts
  - tests/paths.test.ts
---

# 01 · Entorno dev en Vercel con adaptador condicional

## Purpose

Que el proyecto `cer-molina-web-dev` compile y sirva la web pública en la raíz (`/`) y el
backoffice en `/admin` desde Vercel, sin romper el desarrollo local con `@astrojs/node`.
**GitHub Pages se retira por completo**: no es destino, no es fallback y no condiciona la base de
la aplicación. Es la base de la fase 1 de 0.3.0.

## Context

El deployment actual está roto. Se ha comprobado contra la URL dev con la cabecera de bypass
activada (sin imprimir el secreto):

| Comprobación | Resultado |
| --- | --- |
| `GET /` | `200`. El HTML referencia `/cer-molina-ser/_astro/…css` y todos los enlaces internos con `/cer-molina-ser/` |
| `GET /cer-molina-ser/_astro/…css` | `404`. La web se sirve sin estilos |
| `GET /cer-molina-ser/adopciones/gatos` | `404` |
| `GET /adopciones/gatos` | `200`. La página existe en la raíz |
| `GET /admin` | `404` |
| `GET /api/auth/login` | `404 NOT_FOUND` de Vercel |
| `GET /robots.txt` | `404` |

Causas reales, por orden de impacto:

1. **Base equivocada en el build.** El proyecto compila con `base: "/cer-molina-ser"` porque
   `BASE_PATH` no llega con valor `/` al build de Vercel. Las páginas se generan en la raíz, pero
   los assets y enlaces apuntan al subpath. De ahí los 404 y la web sin CSS.
2. **Adaptador equivocado.** `astro.config.mjs` usa `@astrojs/node` en modo `standalone` y escribe
   el servidor en `dist-server/`. Vercel no arranca ese servidor: sirve solo el cliente estático.
   Por eso `/admin` y las rutas `prerender = false` no existen en el deployment.
3. **Sin `vercel.json`.** No hay build command versionado ni cabeceras para `/admin`. El panel
   puede haber quedado con el build por defecto (`astro build`), que tampoco ejecuta el sync
   público que llega en la spec 02.
4. **Sin `public/robots.txt`.** El proyecto solo publica `favicon.svg` y `logo.jpg`.
5. **GitHub Pages sigue en la configuración y en la documentación.** El workflow
   `.github/workflows/deploy.yml` ya no existe, pero `astro.config.mjs` mantiene
   `https://vandalieu06.github.io` y el subpath `/cer-molina-ser` como valores por defecto, y
   `AGENTS.md`, `README.md`, `Dockerfile` y varios `docs/` siguen describiéndolo como destino. Hay
   que retirarlo del repo y del plan.

Lo que no se ha podido comprobar: los valores de las variables del panel de Vercel. No hay CLI ni
token de API (`VERCEL_AUTOMATION_BYPASS_SECRET` solo sirve para saltar Deployment Protection, no
para leer el proyecto). El 404 del CSS demuestra que `BASE_PATH` no está en `/` o no está en el
scope que usa el deployment. `SITE_URL` no se puede inferir porque la web aún no emite canonical
ni Open Graph. Se pide confirmación del panel en el checkpoint de aprobación.

## Proposed change

### 1. Adaptador condicional

`astro.config.mjs` decide en tiempo de build:

- En Vercel (`process.env.VERCEL === "1"`): `@astrojs/vercel` con `imageService: false`
  (las imágenes locales se optimizan en build con `sharp`, sin consumir Image Optimization de
  Vercel) y sin `build.client`/`build.server` propios.
- En local: `@astrojs/node` en `standalone`, con `build.client: "."` y
  `build.server: "../dist-server"` como hasta ahora.

`@astrojs/vercel@^11.0.22` entra como `devDependency`; `@astrojs/node` se queda.

### 2. Base y site sin GitHub Pages

La raíz es `/` en todos los entornos. `BASE_PATH` queda como override opcional para un hosting
futuro bajo subpath, no como herencia de Pages:

```js
const isVercel = process.env.VERCEL === "1";
const rawBase = process.env.BASE_PATH || "/";
const base = rawBase === "/" ? "/" : rawBase.replace(/\/+$/, "");
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:4321");
```

En local, la web queda en `http://localhost:4321/` y el admin en
`http://localhost:4321/admin`. `SITE_URL` se mantiene en el panel de Vercel y se documenta, pero ya
no hay un `github.io` de reserva. En previews, `VERCEL_URL` cubre `SITE_URL` si falta.

### 3. `getPath()` a prueba de raíz

Se reescribe `src/utils/paths.ts` para que funcione con base `/`, base vacía y un subpath opcional,
sin dobles barras:

- `getPath("/")` devuelve `/`.
- `getPath("adopciones/gatos")` devuelve `/adopciones/gatos`.
- Con `BASE_PATH=/algo`, devuelve `/algo/adopciones/gatos`.
- Una ruta que ya empieza por la base no se duplica.

`getPath()` se mantiene en todo el proyecto. No es una herencia de Pages: evita rutas escritas a
mano y permite cambiar de hosting sin tocar plantillas.

### 4. `vercel.json` versionado

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "astro",
  "buildCommand": "pnpm sync:public && pnpm build",
  "headers": [
    {
      "source": "/admin(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "same-origin" },
        { "key": "Cache-Control", "value": "private, no-store" }
      ]
    }
  ]
}
```

`buildCommand` en `vercel.json` tiene prioridad sobre el panel, así que el sync público no depende
de una casilla. El build local (`pnpm build`) no lo ejecuta.

### 5. Node 24 y CI

- `package.json` declara `"engines": { "node": "24.x" }` para fijar la versión en Vercel.
- El workflow `ci.yml` deja de ejecutar `pnpm build`: sin datos públicos ni secretos, a partir de
  0.3.0 no puede compilar. CI mantiene `pnpm astro check` y `pnpm test`. El build real lo valida
  Vercel con el entorno del proyecto. Se documenta en `docs/setup-produccion.md`.

### 6. Backoffice: revisión, no rediseño

- `noindex`: ya existe en `AdminBase.astro`; se refuerza con la cabecera `X-Robots-Tag` de
  `vercel.json` y con `Disallow: /admin` en `public/robots.txt` (creado en la spec 03).
- Cookies: se mantienen `HttpOnly`, `SameSite=Lax`, `Secure` con `ADMIN_INSECURE_COOKIE=0` en
  Vercel. El path de la cookie pasa de `/` a `/` (sin cambio) y funciona con base raíz.
- Rate limit: el limitador actual de `src/pages/api/auth/login.ts` es un `Map` en memoria. En
  serverless es best-effort por instancia. **Decisión propuesta:** no se cambia en esta spec; el
  admin dev queda detrás de Deployment Protection y la limitación se documenta como bloqueante
  para producción (spec futura de lanzamiento). Si el usuario prefiere un limitador persistente
  ahora, se añade una colección `loginAttempts` con TTL y tests, fuera de esta spec.
- `security.checkOrigin` se mantiene. Tras el primer deploy se prueba el POST de login; si Vercel
  provoca un 403 por origen, se añade el dominio permitido y se documenta.

### 7. Retirada de GitHub Pages

GitHub Pages no se usa en ningún momento. El workflow `deploy.yml` ya se eliminó, pero quedan
referencias vivas que hay que quitar en esta fase:

| Archivo | Qué se cambia |
| --- | --- |
| `astro.config.mjs` | Fuera `https://vandalieu06.github.io` y el subpath por defecto. Base `/` y site local |
| `AGENTS.md` | Proyecto, stack, comandos, build output y git workflow sin Pages. Admin en `/admin` |
| `README.md` | Fuera URL de Pages, subpath, badge y sección de despliegue. Comandos en `/` |
| `Dockerfile` | Comentarios sin Pages; `BASE_PATH=/` sigue siendo el valor de la imagen |
| `docs/arquitectura.md` | Stack y flujos: Vercel (dev y prod), Docker como respaldo |
| `docs/backoffice.md` | URL local `/admin`, despliegue en Vercel, no "solo local" |
| `docs/setup-produccion.md` | Nota de que Pages ya no existe en config ni docs, no solo el workflow |
| `docs/next-setps.md` | Quitar "mantener GitHub Pages" de los pasos pendientes |
| `scripts/create-user.ts` | Mensaje final con `http://localhost:4321/admin` |
| `public/robots.txt` | Sin `Sitemap` de Pages; `Disallow: /admin` |

No se reescriben las specs históricas de 0.1.0 y 0.2.0 ni las capturas o notas del prototipo:
son registro de lo que se hizo. La regla nueva (Vercel, base `/`, sin Pages) vive en `AGENTS.md`,
`docs/` y las specs de 0.3.0, que son la referencia vigente. Si se quiere purgar también el
histórico, se hace en una spec aparte.

## Technical decision

- **Adaptador condicional y no dos configuraciones:** una sola `astro.config.mjs` mantiene el flujo
  local (`pnpm dev`, `pnpm preview`) y el de Vercel sin duplicar archivos ni scripts.
- **Detección por `VERCEL`:** es la variable que Vercel define en todos sus builds. No depende de
  `NODE_ENV`.
- **Base `/` en todos los entornos:** Pages era la única razón del subpath. Mantenerlo en local
  solo genera rutas que no existen en Vercel y confusión en enlaces y cookies.
- **`BASE_PATH` como override, no como default:** sigue disponible para Docker o un hosting bajo
  subpath, pero el valor por defecto ya no arrastra Pages.
- **`getPath()` se queda:** con base `/` es casi un no-op, pero evita rutas escritas a mano y
  permite cambiar de base sin tocar plantillas.
- **`imageService: false`:** las fotos de sección se optimizan en build con `sharp`; las de gatos
  vienen ya transformadas de Cloudinary. No hace falta la Image Optimization de Vercel.
- **`firebase-admin` 13.x, no 14:** la 14 arrastra `jwks-rsa@4` con `jose@6`, que es ESM puro, y
  las funciones de Vercel fallan con `ERR_REQUIRE_ESM` al cargar Auth. La 13 usa `jose@4` CommonJS.
- **`buildCommand` en `vercel.json`:** queda versionado junto al código y evita que un cambio en el
  panel desactive el sync sin dejar rastro en Git.
- **CI sin build:** el build necesita Firestore. Un fixture de CI para simular datos se descarta
  para no mantener dos caminos de compilación; Vercel compila en cada push.

## Affected files

- `astro.config.mjs`
- `package.json`, `pnpm-lock.yaml`
- `vercel.json` (nuevo)
- `src/utils/paths.ts`, `tests/paths.test.ts` (nuevo)
- `.env.example`
- `.github/workflows/ci.yml`
- `AGENTS.md`, `README.md`, `Dockerfile`
- `docs/arquitectura.md`, `docs/backoffice.md`, `docs/setup-produccion.md`, `docs/next-setps.md`
- `scripts/create-user.ts`

## Changes required in the Vercel panel (dev)

1. **Settings > Build and Deployment**
   - Framework Preset: Astro.
   - Root Directory: `.`.
   - Install Command: `pnpm install --frozen-lockfile`.
   - Build Command: sin override, o `pnpm sync:public && pnpm build`. `vercel.json` manda.
   - Output Directory: sin override (lo gestiona el adaptador).
   - Node.js Version: 24.x.
2. **Settings > Environment Variables**, scope **Production** (la rama de producción del proyecto
   dev es `develop`). En esta fase no se configura Preview: se fusiona en `develop` y se prueba en
   la URL dev.
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_WEB_API_KEY`
     del proyecto `cer-molina-de-segura-dev`.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
     `CLOUDINARY_FOLDER_PREFIX=dev/cer-molina-segura`.
   - `BASE_PATH=/` (opcional, el default ya es `/`).
   - `SITE_URL=https://cer-molina-web-dev-three.vercel.app`.
   - `ADMIN_INSECURE_COOKIE=0`.
   - `PUBLIC_RESOURCE_PLACEHOLDERS=1` y `RESOURCE_PLACEHOLDER_URL=https://pdfobject.com/pdf/sample.pdf`
     solo en dev, para los documentos de ejemplo. Producción no las define.
   - `VERCEL_DEPLOY_HOOK_URL=<hook del proyecto dev>` (secreto, solo servidor).
3. **Deploy Hook**: Settings > Git > Deploy Hooks, rama `develop`, nombre `admin-rebuild`. La URL
   se guarda como `VERCEL_DEPLOY_HOOK_URL` en Production (y en `.env` local si se prueba). El botón
   «Actualizar web» del admin la usa.
4. **Deployment Protection**: se mantiene activa. El secreto de bypass vive solo en `.env` local.
5. **Producción**: no se toca ni se crea el proyecto `cer-molina-web-prod`.

## Tests

- `tests/paths.test.ts`: base `/`, base vacía, base `/algo`; rutas con y sin barra inicial; ruta
  que ya contiene la base; cadena vacía.
- `pnpm astro check` y `pnpm test` en verde.
- `pnpm build` local en verde después de `pnpm sync:public` (spec 02).
- `pnpm dev` sirve la web en `http://localhost:4321/` y el admin en
  `http://localhost:4321/admin`.
- Humo en Vercel con bypass:
  - `/` devuelve `200` y su CSS devuelve `200`.
  - `/adopciones/gatos` devuelve `200`.
  - Ningún HTML generado contiene `/cer-molina-ser/`.
  - `/admin` devuelve `200` (login) y `/admin/login` incluye `noindex`.
  - `POST /api/auth/login` con una cuenta de prueba no devuelve 403 por origen.
  - `robots.txt` responde y bloquea `/admin`.
- `git grep` no encuentra `github.io`, `GitHub Pages` ni `withastro/action` en `AGENTS.md`,
  `README.md`, `astro.config.mjs`, `Dockerfile` ni `docs/` (las specs históricas quedan fuera).

## Acceptance criteria

- [ ] El deployment de `develop` en `cer-molina-web-dev` sirve la web con estilos y navegación
      funcional en la raíz.
- [ ] `/admin` y `/api/auth/*` existen y responden en Vercel.
- [ ] El build local con `@astrojs/node` sigue funcionando, con la web en `/` y el admin en
      `/admin`.
- [ ] `BASE_PATH` y `SITE_URL` ya no son imprescindibles para que Vercel funcione, pero están
      documentadas y configuradas.
- [ ] `vercel.json` define el build con sync y las cabeceras de `/admin`.
- [ ] CI ejecuta `astro check` y `test` sin secretos y sin build.
- [ ] `docs/setup-produccion.md` refleja los pasos reales del panel y la verificación.
- [ ] GitHub Pages ha desaparecido de la configuración, de `AGENTS.md`, de `README.md`, de
      `Dockerfile` y de los `docs/` vivos.
- [ ] No se ha tocado el proyecto de producción ni `main`.

## Out of scope

- Crear o configurar `cer-molina-web-prod`.
- Cambiar el rate limit del login (queda documentado como pendiente para producción).
- Cache con tags, Deploy Hooks y dominio propio.
- Sustituir datos locales por datos públicos (spec 02).
- Reescribir las specs históricas de 0.1.0 y 0.2.0 ni las capturas del prototipo: son registro de
  lo que se hizo. Si se quieren purgar, va en una spec aparte.
