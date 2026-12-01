# CER Molina Segura

Sitio web estático de **CER Molina Segura**, protectora de gatos sin ánimo de lucro
(colonias felinas, adopciones, voluntariado y donaciones). Todo el contenido está en
**español** y el sitio se publica en **Vercel**, en la raíz del dominio.

- Repositorio: https://github.com/vandalieu06/cer-molina-ser
- Desarrollo: https://cer-molina-web-dev-three.vercel.app/

## Stack

- **Astro 7** (SSG estático, Vite 8 / Rolldown) + **TypeScript** (`astro/tsconfigs/strict`)
- **Tailwind CSS v4** vía `@tailwindcss/vite` — los tokens viven en `src/styles/global.css`
  (`@theme`); no hay `tailwind.config.js`
- **pnpm** (ver `packageManager` en `package.json`)
- `@lucide/astro` (iconos) y `sharp` + `astro:assets` (optimización de imágenes)
- **Backoffice**: Firebase Auth + Firestore + Cloudinary, con `@astrojs/node` en local y
  `@astrojs/vercel` en Vercel
- Despliegue público: **Vercel** (`develop` en el proyecto dev; producción pendiente)

## Requisitos

- Node `24.x`
- pnpm (se recomienda `corepack enable`)

## Comandos

| Comando            | Acción                                                        |
| :----------------- | :------------------------------------------------------------ |
| `pnpm install`     | Instala dependencias                                          |
| `pnpm dev`         | Servidor de desarrollo en `http://localhost:4321/`            |
| `pnpm sync:public` | Genera `src/data/public/` desde Firestore (necesario antes de `dev`/`build`) |
| `pnpm build`       | Genera el sitio de producción en `./dist/`                    |
| `pnpm preview`     | Previsualiza el build localmente                              |
| `pnpm astro check` | Comprobación de tipos (requiere `@astrojs/check` + `typescript`) |
| `pnpm test`        | Tests puros con Vitest                                        |
| `pnpm env:check`   | Diagnóstico de Firebase y Cloudinary                          |
| `pnpm user:create` | Crea una cuenta del backoffice                                |
| `pnpm seed`        | Carga el contenido real en Firestore de desarrollo            |
| `pnpm backup`      | Copia Firestore de desarrollo fuera del repo                  |

## Backoffice (0.2.0)

El panel interno vive en `/admin`. En local se ejecuta con `@astrojs/node`; en Vercel dev se
despliega en el mismo proyecto, detrás de Deployment Protection:

```sh
pnpm install
cp .env.example .env   # Firebase dev + Cloudinary dev
pnpm env:check
pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role admin
pnpm seed
pnpm sync:public
pnpm dev
# http://localhost:4321/admin
```

- Roles: **administración** (todo) y **editora** (contenido, publica y despublica, activa recursos;
  sin archivar ni usuarios).
- La web pública lee el snapshot `src/data/public/`, generado con `pnpm sync:public`. No habla con
  Firebase desde el navegador.
- El build separa `dist/` (web pública) y `dist-server/` (admin local); en Vercel el adaptador genera
  `.vercel/output`.
- Guía completa: [`docs/backoffice.md`](./docs/backoffice.md).

## Despliegue con Docker

La imagen es multi-stage: Node + pnpm compilan el sitio y `nginx:alpine` sirve `dist/` (sin Node en
producción). Imagen resultante ~181 MB.

```sh
docker build -t cer-molina-ser .
docker run --rm -p 8080:80 cer-molina-ser   # http://localhost:8080
```

En el contenedor el sitio se sirve en la **raíz** (`BASE_PATH=/`), igual que en Vercel y en local.

| Variable | Tipo | Default | Uso |
| :-- | :-- | :-- | :-- |
| `BASE_PATH` | fijada en la imagen | `/` | Prefijo de todas las rutas (override opcional) |
| `SITE_URL` | build arg | `http://localhost:4321` | Solo `Astro.site` (canonical/OG) |

No hay variables de runtime: `nginx` solo sirve ficheros.

> El contenedor sirve el sitio en la raíz. Un subpath solo tendría sentido con `BASE_PATH` y una
> configuración de nginx a medida; no es el caso de CER.

### Dokploy

- **Application → Build Type: Dockerfile** (o un servicio **Compose** con el `docker-compose.yml`).
- `Dockerfile Path`: `Dockerfile` · `Docker Context Path`: `.` · `Docker Build Stage`: *vacío*.
- **No hay build args obligatorios**: la imagen ya compila con `BASE_PATH=/`. La pestaña de
  variables de runtime no afecta (no llega al build).
- Puerto del servicio: `80`. El dominio (incluidos los `*.sslip.io` que genera Dokploy) y el TLS los
  gestiona Traefik; no publiques puertos al host.

## Estructura

```text
/
├── nginx/default.conf          # config de nginx dentro del contenedor
├── public/                     # assets estáticos servidos tal cual
├── specs/                      # specs del flujo SDD (por versión)
├── src
│   ├── assets/                 # imágenes de sección (heroes, 404...)
│   │   └── fichas_gatos/       # LEGADO: solo lo usa el seed, no la web
│   ├── components/
│   │   ├── admin/              # shell, tablas y formularios del backoffice
│   │   ├── icons/              # iconos de marca propios (SVG)
│   │   └── <seccion>/          # secciones: home, adopciones, contacto...
│   ├── actions/                # Astro Actions del admin (cats, posts, team...)
│   ├── content/blog/           # LEGADO: posts .md para el seed
│   ├── content.config.ts       # colección blog (legado del seed)
│   ├── data/
│   │   ├── pages.ts            # fuente de verdad de la navegación
│   │   └── public/             # snapshot generado por sync:public (ignorado por Git)
│   ├── layouts/                # Layout público y AdminLayout
│   ├── lib/
│   │   ├── auth/               # sesión, guardias, usuarios y roles
│   │   ├── cloudinary/         # firma de subidas
│   │   ├── content/            # esquemas y acceso a contenido del admin
│   │   ├── firebase/           # Admin SDK (servidor)
│   │   └── public/             # esquemas, normalización, selección e imágenes públicas
│   ├── middleware.ts           # protege /admin y las acciones
│   ├── pages/                  # páginas públicas + admin/
│   ├── styles/                 # global.css (web) y admin.css (panel)
│   └── utils/paths.ts          # helper getPath() para enlaces internos
├── scripts/                    # create-user, seed, backup, env:check, sync-public
├── tests/                      # Vitest (esquemas, slugs, markdown, permisos, datos públicos)
├── AGENTS.md                   # guía para agentes + flujo SDD
├── Dockerfile                  # imagen de producción (Node + pnpm → nginx)
├── docker-compose.yml          # despliegue en Dokploy / pruebas locales
└── package.json
```

## Notas de desarrollo

- **Usa siempre `getPath()`** de `@utils/paths` para enlaces y assets internos. La base es `/` en
  todos los entornos; `BASE_PATH` queda como override opcional y evita rutas escritas a mano.
- Las **páginas son envoltorios finos** que componen componentes de `src/components/<seccion>/`.
- La **navegación** se define en `src/data/pages.ts` (no en el `Header`).
- Los **gatos, noticias, equipo y recursos** se editan en el panel. Después, `pnpm sync:public` en
  local o el botón **Actualizar web** en el admin de Vercel.
- La **web pública es estática**: lee `src/data/public/` y nunca importa `firebase-admin` ni el SDK
  cliente de Firebase.
- `src/assets/fichas_gatos` y `src/content/blog` se conservan solo para el seed. No son la fuente de
  la web desde 0.3.0.
- En el **admin**, las páginas de `src/pages/admin` van con `prerender = false`, usan `AdminLayout` y
  llaman a las acciones de `src/actions`.

Las convenciones completas y el flujo **Spec-Driven Development (SDD)** obligatorio están en
[`AGENTS.md`](./AGENTS.md).
