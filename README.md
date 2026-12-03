# CER Molina Segura

Web de **CER Molina Segura**, protectora de gatos sin ánimo de lucro (colonias felinas, adopciones,
voluntariado y donaciones). Incluye la web pública y un backoffice en `/admin`; todo el contenido
está en **español**.

- Repositorio: https://github.com/vandalieu06/cer-molina-ser
- Desarrollo: https://cer-molina-web-dev-three.vercel.app/ (protegido con Deployment Protection)
- Documentación: [`docs/`](./docs)

## Stack

| Capa | Stack |
| :-- | :-- |
| Web | **Astro 7** + **TypeScript** |
| Estilos | **Tailwind CSS 4** |
| Datos y autenticación | **Firebase** (Firestore + Auth) |
| Imágenes | **Cloudinary** |
| Despliegue | **Vercel** |

## Requisitos

- Node **24.x**
- pnpm **12** (se recomienda `corepack enable`)

## Puesta en marcha

```sh
pnpm install
cp .env.example .env   # Firebase dev + Cloudinary dev
pnpm env:check
pnpm sync:public
pnpm dev
```

- Web pública: `http://localhost:4321/`
- Backoffice: `http://localhost:4321/admin`

El detalle de variables, primer usuario y contenido está en
[`docs/backoffice.md`](./docs/backoffice.md).

## Comandos

| Comando | Acción |
| :-- | :-- |
| `pnpm install` | Instala dependencias |
| `pnpm dev` | Servidor de desarrollo en `http://localhost:4321/` |
| `pnpm sync:public` | Genera `src/data/public/` desde Firestore (necesario antes de `dev`/`build`) |
| `pnpm build` | Genera la web pública en `dist/` y el servidor del admin en `dist-server/` |
| `pnpm preview` | Sirve el build local con el adaptador de Node |
| `pnpm astro check` | Comprobación de tipos |
| `pnpm test` | Tests con Vitest |
| `pnpm test:watch` | Tests en modo vigilancia |
| `pnpm images:optimize` | Genera los WebP optimizados de `src/assets/` desde los originales |
| `pnpm env:check` | Diagnóstico de `.env`, Firebase y Cloudinary |
| `pnpm user:create` | Crea una cuenta del backoffice |
| `pnpm seed` | Carga el contenido real en Firestore de desarrollo |
| `pnpm backup` | Copia Firestore de desarrollo fuera del repo |

## Backoffice

El panel interno vive en `/admin` y usa Firebase Auth, Firestore y Cloudinary. Hay dos roles:
**administración** (todo) y **editora** (contenido, publicar/despublicar y activar recursos; sin
archivar ni gestionar usuarios).

La web pública es estática: lee el snapshot `src/data/public/`, generado con `pnpm sync:public`, y
no habla con Firebase desde el navegador. Guía completa:
[`docs/backoffice.md`](./docs/backoffice.md).

## Despliegue

El despliegue es **Vercel**. El proyecto dev `cer-molina-web-dev` publica la rama `develop` y ejecuta
`pnpm sync:public && pnpm build` en cada deploy. Para reflejar cambios de contenido, el admin usa el
botón **Actualizar web**, que lanza un Deploy Hook. El proyecto de producción aún no existe.

Runbook completo: [`docs/setup-produccion.md`](./docs/setup-produccion.md).

## Estructura

```text
/
├── public/                 # assets estáticos
├── specs/                  # specs del flujo SDD
├── src/
│   ├── actions/            # acciones del backoffice
│   ├── components/         # secciones públicas, admin e iconos
│   ├── data/               # navegación y snapshot público
│   ├── layouts/            # layouts público y admin
│   ├── lib/                # Firebase, Cloudinary, contenido y datos públicos
│   ├── pages/              # rutas públicas y /admin
│   └── styles/             # global.css y admin.css
├── scripts/                # sync, seed, backup, usuarios, imágenes
├── tests/                  # tests de Vitest
└── docs/                   # arquitectura, backoffice, despliegue...
```

## Documentación

- [`docs/arquitectura.md`](./docs/arquitectura.md) — stack, flujos, datos y seguridad.
- [`docs/backoffice.md`](./docs/backoffice.md) — panel, roles, contenido, seed y backups.
- [`docs/setup-produccion.md`](./docs/setup-produccion.md) — paso a Vercel y Firebase de producción.
- [`docs/images.md`](./docs/images.md) — pipeline y estándar de imágenes.
- [`docs/structure.md`](./docs/structure.md) — guion de contenidos del sitio.
- [`AGENTS.md`](./AGENTS.md) — convenciones de código y flujo SDD.
- [`specs/`](./specs) — plan y contrato por versión.

## Convenciones

- Usa `getPath()` de `@utils/paths` para enlaces y assets internos.
- Los gatos, noticias, equipo y recursos se editan en `/admin`; después, `pnpm sync:public` o el
  botón **Actualizar web**.
- Todo cambio de código pasa por una spec aprobada en `specs/`. El resto de convenciones está en
  [`AGENTS.md`](./AGENTS.md).
