---
code: "02"
title: "Capa de datos públicos desde Firestore dev"
project: "cer-molina-ser"
status: in-progress
version: "0.3.0"
date: 2026-12-01
tags: [spec, sdd, datos, firestore, sync]
affected_files:
  - scripts/sync-public.ts
  - src/lib/public/schemas.ts
  - src/lib/public/normalize.ts
  - src/lib/public/select.ts
  - src/lib/public/load.ts
  - src/lib/public/images.ts
  - src/lib/markdown.ts
  - src/data/public/ (generado, ignorado por Git)
  - src/pages/adopciones/gatos.astro
  - src/pages/adopciones/adoptados/index.astro
  - src/pages/adopciones/adoptados/pagina/[page].astro
  - src/components/adopciones/GaleriaGatos.astro
  - src/pages/noticias/index.astro
  - src/pages/noticias/[...slug].astro
  - src/components/home/Notices.astro
  - src/components/sobre-nosotros/Equipo.astro
  - src/components/recursos/ListaRecursos.astro
  - src/components/voluntariado/Descargas.astro
  - src/pages/index.astro
  - src/pages/recursos.astro
  - src/pages/voluntariado.astro
  - src/actions/rebuild.ts
  - src/actions/index.ts
  - src/lib/admin/rebuild.ts
  - src/lib/admin/rebuild-policy.ts
  - src/components/admin/Topbar.astro
  - package.json
  - .gitignore
  - .env.example
  - docs/arquitectura.md
  - docs/backoffice.md
  - tests/public-sync.test.ts
  - tests/public-select.test.ts
  - tests/public-images.test.ts
  - tests/markdown.test.ts
  - tests/no-firebase-public.test.ts
  - tests/rebuild.test.ts
---

# 02 · Capa de datos públicos desde Firestore dev

## Purpose

Que la web pública se alimente del contenido real publicado en Firestore de desarrollo y deje de
leer `src/assets/fichas_gatos`, `src/content/blog` y los arrays de los componentes. Los datos se
generan en cada build con las credenciales del entorno, se validan con Zod y no se commitean. En
esta fase **no cambia el diseño**: solo la fuente de datos.

## Context

Estado real del Firestore `cer-molina-de-segura-dev`, comprobado en esta sesión:

| Colección | Documentos | Público esperado |
| --- | --- | --- |
| `cats` | 118 | 14 `available`, 103 `adopted`, 1 `memory` (Ernes). Todos `published: true`, `archived: false` |
| `posts` | 4 | 4 publicadas con slugs `record-adocpiones`, `campana-invierno`, `nueva-zona-juegos`, `ley-benestiar` |
| `team` | 1 | Jhonny, Desarrollo web y apoyo informático, sin foto |
| `resources` | 7 | **0**: los 7 tienen URL vacía y `active: false` |

Datos de los 14 gatos en adopción: todos tienen foto principal, alt, sexo, edad y carácter; ninguno
tiene `color`, `description` ni galería. Noa, Lila y Tarzán tienen `note` de caso especial.

La web actual:

- `src/pages/adopciones/gatos.astro` hace `import.meta.glob` de `src/assets/fichas_gatos` y muestra
  los 103 adoptados en la misma página, sin paginar.
- `src/pages/noticias/*` lee la colección `blog` de `src/content/blog`.
- `src/components/sobre-nosotros/Equipo.astro` tiene tres nombres inventados.
- `src/components/recursos/ListaRecursos.astro` y `src/components/voluntariado/Descargas.astro`
  tienen arrays con documentos y pesos inventados, todos con `href="#"`.

## Proposed change

### 1. Script `scripts/sync-public.ts`

CLI con el Admin SDK, ejecutada por `pnpm sync:public` y por el build de Vercel.

- Variables: las mismas de `src/lib/env.ts`. Sin secretos no arranca y el mensaje explica qué
  falta.
- Lee **solo** las colecciones permitidas: `cats`, `posts`, `team`, `resources`. Nunca `users` ni
  `audit`.
- Filtros:
  - `cats`, `posts`, `team`: `published == true` y `archived == false`.
  - `resources`: `active == true`, `archived == false` y URL `http` o `https`.
  - **Excepción solo de desarrollo:** si `PUBLIC_RESOURCE_PLACEHOLDERS=1`, los recursos no
    archivados sin URL se incluyen con `RESOURCE_PLACEHOLDER_URL` (el PDF de ejemplo) y
    `placeholder: true`, aunque estén inactivos. Es lo que permite ver las secciones llenas antes
    de que CER suba los documentos. En Vercel dev se activa; en producción no se define nunca. Sin
    la variable, se excluyen como hasta ahora.
  - Se vuelve a filtrar en memoria antes de escribir, como defensa en profundidad.
- Valida cada documento con los esquemas existentes de `src/lib/content/schemas.ts` mediante
  `normalize.ts`. Un documento inválido **falla el build** con su id y el campo culpable, para que
  se corrija en el backoffice.
- Comprueba que los `slug` son únicos (gatos y noticias). Un duplicado falla con la lista de ids.
- Escribe JSON atómico (temporal + rename) en `src/data/public/`:
  `cats.json`, `posts.json`, `team.json`, `resources.json`, `meta.json`.
- `meta.json`: `schemaVersion`, `generatedAt` (ISO), `projectId`, `counts` de lo publicado y de lo
  descartado. Permite verificar en los logs de Vercel que se ha leído el proyecto dev (118/4/1/0).
- `--dry-run` imprime el resumen sin escribir. No hay modo fixture: el build real lo valida Vercel
  con el entorno del proyecto y los tests usan objetos en memoria.
- Crea el directorio si no existe y borra JSON antiguos antes de escribir, para no dejar datos de
  un entorno anterior.
- Orden estable: gatos por estado (`available`, `foster`, `adopted`, `memory`), luego `order` y
  nombre; noticias por fecha descendente; equipo por `order` y rol; recursos por sección, `order` y
  título.

**No se commitea.** Se añade `src/data/public/` a `.gitignore` y se documenta que cada entorno
genera sus datos.

### 2. DTOs públicos mínimos

Los JSON no son volcados de Firestore. Son objetos cerrados, con solo los campos que la web
necesita y sin marcas de visibilidad:

- `PublicCat`: `name`, `slug`, `status`, `sex`, `age`, `character`, `note`, `description`,
  `mainImage`, `gallery`, `alt`, `featured`, `order`.
- `PublicPost`: `slug`, `title`, `excerpt`, `tag`, `date`, `content`, `cover`, `coverAlt`.
- `PublicTeam`: `role`, `name`, `bio`, `photo`, `alt`, `order`.
- `PublicResource`: `section`, `title`, `description`, `url`, `icon`, `order`, `placeholder`.
- `PublicImage`: `publicId`, `url`, `width`, `height`; las galerías añaden `alt`.

`placeholder` solo puede ser `true` cuando el recurso se ha rellenado con el PDF de ejemplo en
desarrollo. La web lo pinta con una etiqueta «Documento de ejemplo» para que nadie lo confunda con
un documento real.

Se eliminan `published`, `archived`, `active`, `authorUid`, `authorName`, `createdAt`,
`updatedAt`, correos y cualquier campo desconocido. Zod descarta las claves no declaradas. Un test
lo comprueba. Así una página no puede enseñar un borrador por error: lo que no es público no llega
al JSON.

### 3. Módulos de lectura

- `src/lib/public/schemas.ts`: esquemas Zod de los ficheros (`array(publicCatSchema)` y `meta`).
- `src/lib/public/normalize.ts`: funciones puras `toPublicCat`, `toPublicPost`, `toPublicTeam`,
  `toPublicResource`, `toPublicMeta`. Sin I/O, testeables.
- `src/lib/public/select.ts`: funciones puras de selección y presentación:
  `catsByStatus`, `sortCats`, `ageBand`, `catStats`, `relatedCats`, `paginate`, `visibleTeam`,
  `visibleResources`, etiquetas de estado, sexo y edad. Sin I/O.
- `src/lib/public/load.ts`: único punto que lee los JSON con
  `import.meta.glob("/src/data/public/*.json", { eager: true, import: "default" })`, valida con
  Zod y exporta `getCats()`, `getPosts()`, `getTeam()`, `getResources()`, `getMeta()`. Si falta un
  fichero, lanza un error accionable: «Faltan los datos públicos. Ejecuta pnpm sync:public».
- `src/lib/public/images.ts`: construye URLs y `srcset` de Cloudinary con `f_auto,q_auto` y
  `c_fill,w_,h_`. Solo transforma URLs de `res.cloudinary.com`; cualquier otra se devuelve tal
  cual. No descarga originales en build.

`load.ts` es el único módulo que depende de Vite; los tests importan `normalize.ts`, `select.ts` e
`images.ts`, que son puros.

### 4. Markdown de noticias

Se extrae `src/lib/markdown.ts` con una instancia única de `markdown-it` (`html: false`,
`linkify: true`, `breaks: false`) y `renderMarkdown(text)`. Lo usan las páginas públicas y los
tests. `tests/markdown.test.ts` pasa a importar esa instancia. La web pública no carga EasyMDE.

### 5. Sustitución de fuentes sin rediseño

- **Galería** (`/adopciones/gatos`): 14 `available` desde `cats.json`. Los 103 adoptados salen de
  la página y pasan a `/adopciones/adoptados`, paginados de 20 en 20 (6 páginas). La memoria
  (Ernes) se queda en un bloque separado en la propia galería. Se mantiene el aspecto actual de
  tarjeta y rejilla; solo cambia el origen y la paginación.
- **Adoptados**: `/adopciones/adoptados` (página 1) y `/adopciones/adoptados/pagina/[page]` (2 a 6).
  Navegación anterior/siguiente y números, sin query params, para que sea estático e indexable.
- **Noticias**: `/noticias` y `/noticias/[slug]` leen `posts.json`; el slug de Firestore sustituye
  al `id` del archivo. Las URLs actuales se conservan porque los 4 slugs coinciden.
- **Home**: las noticias recientes salen de `posts.json`; los destacados y las cifras salen de
  `cats.json`.
- **Equipo**: se retiran los tres nombres inventados y se pinta `team.json`. Nombre vacío se
  muestra como «Pendiente de CER». Si hay nombre y falta foto, se muestra el nombre con un hueco de
  foto marcado «Foto pendiente». La foto de Jhonny se sube a Cloudinary dev y se guarda en su
  documento de `team`.
- **Recursos y voluntariado**: solo recursos activos con URL. En desarrollo, si
  `PUBLIC_RESOURCE_PLACEHOLDERS=1`, los que no tienen URL se rellenan con el PDF de ejemplo y se
  marcan «Documento de ejemplo». En producción la variable no existe y las secciones sin documentos
  muestran un estado vacío honesto («CER está preparando estos documentos»), sin arrays inventados,
  sin pesos y sin `href="#"`.
- **No se borran** `src/assets/fichas_gatos`, `src/content/blog` ni `src/content.config.ts`: siguen
  alimentando el seed y se retirarán en la fase 6.

### 6. `package.json` y documentación

- `"sync:public": "tsx --env-file-if-exists=.env scripts/sync-public.ts"`.
- `"build"` no cambia: el sync se ejecuta antes en Vercel (`vercel.json`) y a mano en local.
- `.env.example` documenta que el sync necesita las variables de Firebase.
- `docs/arquitectura.md` y `docs/backoffice.md` describen el flujo publicar → sync → build.

### 7. Frescura de datos: rebuild bajo demanda

La web sigue siendo estática. No hay API pública por gato ni lectura de Firestore por visita. Para
que un cambio de estado o un gato nuevo llegue a la web:

1. CER guarda o publica en el backoffice.
2. El backoffice llama a un **Deploy Hook** de Vercel (`VERCEL_DEPLOY_HOOK_URL`, solo en servidor).
3. Vercel ejecuta `pnpm sync:public && pnpm build` y publica la web actualizada en 1 o 2 minutos.

Implementación:

- `src/lib/admin/rebuild.ts`: `requestRebuild(actor)` comprueba que existe la variable, aplica un
  cooldown de 2 minutos guardado en `settings/rebuild` (Firestore) y hace `POST` al hook. Si falla,
  devuelve un error accionable y lo registra en `audit`.
- `src/actions/rebuild.ts`: acción `rebuild.publicSite` protegida con `requireActorAction`
  (administración y editora). Registra la petición en `audit`.
- `src/components/admin/Topbar.astro`: botón «Actualizar web» con estado de carga y aviso de que
  tarda un par de minutos. Tras guardar o publicar, el panel recuerda que hay que pulsarlo.
- Sin automatismo en esta fase: un botón manual evita builds duplicados y deja claro cuándo se
  publica. Si más adelante se quiere automático, se engancha a las acciones de gatos y noticias.
- La colección `settings` no se respalda: es estado efímero del panel.
- Documentación: `docs/backoffice.md` y `docs/setup-produccion.md` explican cómo crear el hook y
  qué URL va en `VERCEL_DEPLOY_HOOK_URL`.

## Technical decision

- **Snapshot en build, no lectura en runtime:** mantiene la web estática, sin SDK de Firebase en el
  navegador y sin coste de lecturas por visita. Es la opción correcta para 118 gatos y tráfico
  bajo: la frescura se resuelve con un rebuild de 1 o 2 minutos, no con una API por ficha.
- **Rebuild manual en 0.3.0:** un botón «Actualizar web» es suficiente para un equipo de una
  persona y evita builds en cada guardado. La API por gato queda descartada: obligaría a SSR o ISR
  en galería, adoptados y fichas, con más coste y más superficie.
- **Crecimiento del catálogo:** la paginación y las fichas se generan desde los datos. Al añadir
  gatos, el rebuild recalcula las 6 páginas de adoptados y las fichas nuevas sin tocar código. Con
  miles de gatos habría que revisar el tiempo de build, no la arquitectura.
- **Filtrar en el sync, no en las páginas:** si el JSON solo contiene público, es imposible que una
  página enseñe un borrador. Los DTO no llevan `published`.
- **`import.meta.glob` con JSON generados:** `astro check` y `test` funcionan sin datos; el build
  falla con un mensaje claro si falta el snapshot. Alternativa descartada: leer con `fs` en cada
  página, que rompe el grafo de Vite y el tipado.
- **Módulos puros separados del loader:** permite tests reales sin Firestore ni Vite.
- **Paginación por rutas estáticas:** `?page=` no genera páginas estáticas y perjudica el SEO.
- **Fallar ante datos inválidos:** un documento roto debe arreglarse en el backoffice, no omitirse
  en silencio.

## Affected files

Los de la cabecera. Además:

- `src/lib/content/schemas.ts` se reutiliza sin cambios (si hace falta, se exporta algún tipo).
- `src/pages/adopciones/gatos.astro` deja de usar `import.meta.glob` de imágenes.
- `src/components/adopciones/GaleriaGatos.astro` pasa a recibir `PublicCat[]` o se sustituye por la
  tarjeta de la spec 03.
- `src/components/home/Notices.astro` deja de usar `getCollection("blog")`.
- `src/pages/noticias/[...slug].astro` deja de usar `render(entry)`.

## Tests

- `public-sync`: normalización descarta campos privados y de visibilidad; filtra archivados, no
  publicados, recursos sin URL y `mailto:`; ordena; detecta slugs duplicados; `meta.counts`. Con
  `PUBLIC_RESOURCE_PLACEHOLDERS=1`, los recursos sin URL entran con `placeholder: true` y la URL de
  ejemplo; sin la variable, no entran.
- `public-select`: 14 disponibles, 103 adoptados y paginación 20/20/20/20/20/3; `ageBand` con
  «2 meses», «8 meses», «1 año», «1 año y medio», «4 años»; `catStats` (7 machos, 7 hembras,
  2 gatitos); equipo sin nombre; recursos sin URL fuera.
- `public-images`: transformación solo de `res.cloudinary.com`, `srcset` con anchos crecientes,
  URL no Cloudinary intacta.
- `markdown`: se mantienen los 4 tests actuales usando `src/lib/markdown.ts`.
- `no-firebase-public`: ningún archivo de `src/pages` o `src/components` fuera de `admin/` importa
  `firebase-admin` ni `firebase/`.
- `rebuild`: sin `VERCEL_DEPLOY_HOOK_URL` devuelve error claro; el cooldown de 2 minutos evita dos
  POST seguidos; el hook no se serializa al cliente.
- `pnpm astro check`, `pnpm test` y `pnpm build` en verde después de `pnpm sync:public`.

## Acceptance criteria

- [ ] `pnpm sync:public` genera los cinco JSON y el resumen coincide con 118 gatos (14/103/1),
      4 noticias, 1 miembro y 0 recursos reales (7 placeholders en dev).
- [ ] Los JSON no contienen `users`, `audit`, correos, `published`, `archived`, `active`,
      `authorUid` ni `authorName`.
- [ ] `/adopciones/gatos` muestra exactamente 14 gatos y un bloque de memoria con Ernes.
- [ ] `/adopciones/adoptados` pagina 103 gatos de 20 en 20 en 6 páginas, con navegación estática.
- [ ] Un gato adoptado no aparece en la galería principal; un gato archivado o no publicado no
      aparece en ningún sitio.
- [ ] `/noticias` y las 4 fichas funcionan con los slugs de Firestore.
- [ ] El equipo no contiene nombres inventados; sin nombre se muestra «Pendiente de CER». Jhonny
      muestra su foto.
- [ ] En dev, Recursos y Voluntariado muestran el PDF de ejemplo con la etiqueta «Documento de
      ejemplo»; sin `PUBLIC_RESOURCE_PLACEHOLDERS`, muestran el estado vacío.
- [ ] El botón «Actualizar web» lanza el Deploy Hook, respeta el cooldown y deja rastro en `audit`.
- [ ] La web pública no importa `firebase-admin` ni el SDK cliente.
- [ ] `src/assets/fichas_gatos` y `src/content/blog` siguen en el repo.
- [ ] `pnpm astro check`, `pnpm test` y `pnpm build` en verde.

## Out of scope

- Rediseño B (spec 03) y ficha pública (spec 04).
- Borrar assets locales, contenido markdown o el seed.
- Sembrar contenido. Solo se actualiza la foto de Jhonny y la URL real de Voluntariado que CER ha
  aportado.
- Rebuild automático tras cada guardado e ISR o caché con tags. En 0.3.0 el rebuild es manual.
- API pública por gato o lectura de Firestore por visita.
