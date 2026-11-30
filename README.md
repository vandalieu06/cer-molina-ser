# CER Molina Segura

Sitio web estático de **CER Molina Segura**, protectora de gatos sin ánimo de lucro
(colonias felinas, adopciones, voluntariado y donaciones). Todo el contenido está en
**español** y el sitio se publica en GitHub Pages bajo el subpath `/cer-molina-ser`.

- Repositorio: https://github.com/vandalieu06/cer-molina-ser
- Publicación: https://vandalieu06.github.io/cer-molina-ser/

## Stack

- **Astro 7** (SSG estático, Vite 8 / Rolldown) + **TypeScript** (`astro/tsconfigs/strict`)
- **Tailwind CSS v4** vía `@tailwindcss/vite` — los tokens viven en `src/styles/global.css`
  (`@theme`); no hay `tailwind.config.js`
- **pnpm** (ver `packageManager` en `package.json`)
- `@lucide/astro` (iconos) y `sharp` + `astro:assets` (optimización de imágenes)
- **Content collections** en `src/content/blog` (loader `glob()` en `src/content.config.ts`)
- **Backoffice**: Firebase Auth + Firestore + Cloudinary, con `@astrojs/node` en local
- Despliegue público: GitHub Actions (`withastro/action`) → GitHub Pages al hacer push a `main`

## Requisitos

- Node `>=22.12`
- pnpm (se recomienda `corepack enable`)

## Comandos

| Comando            | Acción                                                        |
| :----------------- | :------------------------------------------------------------ |
| `pnpm install`     | Instala dependencias                                          |
| `pnpm dev`         | Servidor de desarrollo en `http://localhost:4321/cer-molina-ser` |
| `pnpm build`       | Genera el sitio de producción en `./dist/`                    |
| `pnpm preview`     | Previsualiza el build localmente                              |
| `pnpm astro check` | Comprobación de tipos (requiere `@astrojs/check` + `typescript`) |
| `pnpm test`        | Tests puros con Vitest                                        |
| `pnpm env:check`   | Diagnóstico de Firebase y Cloudinary                          |
| `pnpm user:create` | Crea una cuenta del backoffice                                |
| `pnpm seed`        | Carga el contenido real en Firestore de desarrollo            |
| `pnpm backup`      | Copia Firestore de desarrollo fuera del repo                  |

## Backoffice (0.2.0)

El panel interno vive en `/cer-molina-ser/admin` y **solo se ejecuta en local**:

```sh
pnpm install
cp .env.example .env   # Firebase dev + Cloudinary dev
pnpm env:check
pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role admin
pnpm seed
pnpm dev
# http://localhost:4321/cer-molina-ser/admin
```

- Roles: **administración** (todo) y **editora** (contenido, publica y despublica, activa recursos;
  sin archivar ni usuarios).
- La web pública no lee Firestore todavía: sigue con `src/content/blog` y `src/assets/fichas_gatos`.
- El build separa `dist/` (web pública, lo que se despliega) y `dist-server/` (admin local).
- Guía completa: [`docs/backoffice.md`](./docs/backoffice.md).

## Despliegue con Docker

La imagen es multi-stage: Node + pnpm compilan el sitio y `nginx:alpine` sirve `dist/` (sin Node en
producción). Imagen resultante ~181 MB.

```sh
docker build -t cer-molina-ser .
docker run --rm -p 8080:80 cer-molina-ser   # http://localhost:8080
```

En el contenedor el sitio se sirve siempre en la **raíz** (`BASE_PATH=/`), al revés que en GitHub
Pages, que compila con `/cer-molina-ser` cuando no hay variables de entorno.

| Variable | Tipo | Default | Uso |
| :-- | :-- | :-- | :-- |
| `BASE_PATH` | fijada en la imagen | `/` en Docker · `/cer-molina-ser` sin variable | Prefijo de todas las rutas |
| `SITE_URL` | build arg | `https://vandalieu06.github.io` | Solo `Astro.site` (canonical/OG); hoy no se usa |

No hay variables de runtime: `nginx` solo sirve ficheros.

> El contenedor no sirve el sitio bajo un subpath: si necesitas `/cer-molina-ser/` en el VPS,
> despliega Astro en ese subpath con nginx (`root` apuntando a un directorio con esa carpeta) o usa
> un dominio propio.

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
│   ├── assets/                 # imágenes (galería, heroes, blog...)
│   │   └── fichas_gatos/       # galería de gatos, basada en carpetas
│   ├── components/
│   │   ├── admin/              # shell, tablas y formularios del backoffice
│   │   ├── icons/              # iconos de marca propios (SVG)
│   │   └── <seccion>/          # secciones: home, adopciones, contacto...
│   ├── actions/                # Astro Actions del admin (cats, posts, team...)
│   ├── content/blog/           # posts del blog (.md)
│   ├── content.config.ts       # esquema de la colección blog
│   ├── data/pages.ts           # fuente de verdad de la navegación
│   ├── layouts/                # Layout público y AdminLayout
│   ├── lib/
│   │   ├── auth/               # sesión, guardias, usuarios y roles
│   │   ├── cloudinary/         # firma de subidas
│   │   ├── content/            # esquemas y acceso a contenido
│   │   └── firebase/           # Admin SDK (servidor)
│   ├── middleware.ts           # protege /admin y las acciones
│   ├── pages/                  # páginas públicas + admin/
│   ├── styles/                 # global.css (web) y admin.css (panel)
│   └── utils/paths.ts          # helper getPath() para el subpath base
├── scripts/                    # create-user, seed, backup, env:check
├── tests/                      # Vitest (esquemas, slugs, markdown, permisos)
├── AGENTS.md                   # guía para agentes + flujo SDD
├── Dockerfile                  # imagen de producción (Node + pnpm → nginx)
├── docker-compose.yml          # despliegue en Dokploy / pruebas locales
└── package.json
```

## Notas de desarrollo

- **Usa siempre `getPath()`** de `@utils/paths` para enlaces y assets internos: el sitio usa
  `base: "/cer-molina-ser"` y las rutas absolutas escritas a mano (`/foo`) se rompen.
- Las **páginas son envoltorios finos** que componen componentes de `src/components/<seccion>/`.
- La **navegación** se define en `src/data/pages.ts` (no en el `Header`).
- Para **añadir un gato**, suelta una imagen en
  `src/assets/fichas_gatos/{en_adopcion,adoptados,fallecidos_desaparecidos}/`; el nombre del
  archivo se usa como nombre visible.
- Para **publicar una noticia**, añade un `.md` en `src/content/blog` con frontmatter
  `title`/`date`/`tag`/`excerpt`/`image`.
- En el **admin**, las páginas de `src/pages/admin` van con `prerender = false`, usan
  `AdminLayout` y llaman a las acciones de `src/actions`. No se conecta la web pública a Firestore
  en 0.2.0.
- Los cambios de contenido de la asociación se preparan en el panel; la web pública se conectará
  en 0.3.0.

Las convenciones completas y el flujo **Spec-Driven Development (SDD)** obligatorio están en
[`AGENTS.md`](./AGENTS.md).
