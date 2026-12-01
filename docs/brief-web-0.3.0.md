# Brief de integración web 0.3.0

Rama de trabajo: **`feat/web-publica-0.3.0`**.
Estado: **brief pendiente de aprobación**. No es una spec. Antes de escribir código hay que crear
las specs de `specs/0.3.0/` y esperar el OK del usuario, como marca `AGENTS.md`.

Runbook de puesta en marcha: [`docs/setup-produccion.md`](./setup-produccion.md).

## Versión

Este trabajo es **0.3.0**, no 0.2.0. El backoffice 0.2.0 está cerrado, probado y fusionado en
`develop`. Lo que viene ahora es una fase nueva: conectar la web pública a Firestore, aplicar el
diseño B, crear la ficha pública y preparar el despliegue en Vercel. Por eso la rama correcta es
`feat/web-publica-0.3.0`.

## Objetivo

Poner en marcha la web pública con el **diseño B aprobado** y el contenido real que ya vive en
Firestore, para que CER pueda corregir textos y comportamientos probando front y backoffice a la
vez. De momento todo se prueba en **localhost**; Vercel se conecta después. GitHub Pages queda
descartado de forma definitiva: no habrá subpath ni despliegue en Pages.

## Punto de partida

- `develop` contiene el backoffice 0.2.0 completo (merge `b99cdf4`): auth, roles, gatos, noticias,
  equipo, recursos, usuarios, actividad, Cloudinary y backups.
- La web pública sigue con el diseño anterior y lee datos locales:
  - galería de `src/assets/fichas_gatos` (carpetas por estado),
  - blog de `src/content/blog` (4 archivos markdown),
  - equipo con un array en `src/components/sobre-nosotros/Equipo.astro` (incluye tres nombres
    inventados que hay que retirar),
  - recursos con arrays en `src/components/recursos/ListaRecursos.astro` y
    `src/components/voluntariado/Descargas.astro`.
- Firestore de desarrollo tiene 118 gatos, 4 noticias, 10 roles y 7 recursos.
- Cloudinary tiene 119 assets en `dev/cer-molina-segura/{cats,posts}`.
- El prototipo visual aprobado está en `prototypes/web/` (dirección B · Casa de acogida).
- El admin sigue siendo local. El despliegue del admin en Vercel es una decisión aparte.

## Decisiones ya tomadas

1. **Vercel, sin GitHub Pages.** La web pública y el backoffice irán al **mismo proyecto y la misma
   build** de Vercel. De momento solo se prueba en localhost; la URL de Vercel se usará para las
   pruebas y más adelante se conectará un dominio propio.
2. **Equipo pendiente visible.** Los roles sin nombre o sin foto se muestran como «Pendiente de
   CER». No se inventan personas.
3. **Recursos sin URL ocultos.** Solo se publican recursos activos con enlace `http` o `https`.
4. **Gatos: 14 en adopción, historial de adoptados y memoria separada.** La galería principal
   muestra las 14 fichas en adopción. Los 103 adoptados van en un apartado propio, **paginado de 20
   en 20**. Ernes (memoria) va en un bloque aparte, no mezclado con adopciones.
5. **Privacidad antes de lanzar.** Hay que crear `/privacidad` y enlazarla desde el pie antes de
   publicar. La plantilla está en `docs/privacidad-borrador.md` para que CER la corrija y complete.
6. **Los assets locales de gatos no se borran todavía.** `src/assets/fichas_gatos` sigue siendo la
   fuente de la galería actual y del seed. Se eliminará en la fase final, cuando la web lea
   Cloudinary y el seed ya no dependa de esos archivos. Los originales están en
   `docs/cer-molina-cer` y en la copia local de CER.
7. **El backoffice también se publica en Vercel** en la misma build. Eso exige variables de
   entorno, HTTPS y revisar el rate limit antes de exponerlo.
8. **Cloudinary de producción en la misma cuenta**, con prefijo `prod/cer-molina-segura`. El guard
   de `src/lib/cloudinary/sign.ts` debe aceptar `dev/` y `prod/`, nunca otra raíz.
9. **Sin analítica ni cookies de seguimiento.** La política de privacidad lo refleja.
10. **Equipo:** de momento solo **Jhonny · Desarrollo web y apoyo informático**. Los diez roles
    anteriores se han borrado del Firestore de desarrollo; `pnpm seed --only=team` puede recrearlos.
11. **Firebase de producción separado.** No se lanza con el proyecto `-dev`.
12. **Backups de producción** con el mismo script JSON, programados fuera de Vercel y guardados
    cifrados fuera del repo.
13. **GitHub Pages eliminado.** El workflow de Pages ya no existe; Vercel es el destino. El CI se
    mantiene solo para PRs a `main`.
14. **Invitaciones:** enlace manual hasta configurar SMTP de Google Workspace o un proveedor
    transaccional con el dominio de CER.
15. **Dos proyectos Vercel**: `cer-molina-web-dev` para `develop` con Firebase dev y Cloudinary
    `dev/`, y `cer-molina-web-prod` para `main` con Firebase prod y Cloudinary `prod/`.
16. **Datos públicos por entorno**: el snapshot se genera en cada build con las credenciales del
    proyecto correspondiente. No se commitea y no se comparte entre desarrollo y producción.

## Reglas que no cambian

- La web pública es **estática**. El navegador no habla con Firestore.
- Firestore sigue siendo la fuente de verdad; el backoffice escribe con el Admin SDK.
- Cloudinary es la única media. No se usa Firebase Storage.
- `getPath()` para enlaces y assets internos. La base es `/` en local, Vercel y Docker; `BASE_PATH`
  queda solo como override opcional.
- Copy en español, sin em dash. Un solo `h1` por página, alt en imágenes, foco visible.
- No se rompe el backoffice ni sus tests.
- Las URLs actuales que ya funcionan se conservan o se redirigen.

## Arquitectura propuesta

### Capa de datos pública

- Script `scripts/sync-public.ts` con el Admin SDK.
- Lee **solo contenido público**:
  - `cats` con `published: true` y `archived: false`.
  - `posts` con `published: true` y `archived: false`.
  - `team` con `published: true` y `archived: false`.
  - `resources` con `active: true`, `archived: false` y URL `http/https`.
- Nunca lee `users` ni `audit`. Los datos generados no contienen correos ni datos personales.
- Genera JSON en `src/data/public/`: `cats.json`, `posts.json`, `team.json`, `resources.json` y
  `meta.json` con `generatedAt`.
- Tipos y validación en `src/lib/public/content.ts` con Zod, reutilizando los esquemas actuales.
- **No se commitea**: cada entorno genera sus datos con sus credenciales.
- En local: `pnpm sync:public` con el `.env` de desarrollo.
- En Vercel: cada proyecto ejecuta `pnpm sync:public && pnpm build`. El proyecto de desarrollo lee
  Firebase dev; el de producción, Firebase prod.
- Para CI sin secretos: `astro check` y `test`. El build real lo valida Vercel con su entorno. Si se
  quiere compilar en CI, usar un fixture pequeño de datos públicos.
- Las páginas públicas leen los JSON generados, nunca Firestore.

### Flujo local (ahora)

1. Publicar o editar en el backoffice.
2. `pnpm sync:public`.
3. `pnpm dev` y revisar la web en `http://localhost:4321/`.
4. Ajustar textos y comportamientos con CER.

### Dos proyectos Vercel

- **Desarrollo** (`cer-molina-web-dev`): rama `develop`, Firebase dev, Cloudinary
  `dev/cer-molina-segura`, URL `*.vercel.app`. Admin de pruebas.
- **Producción** (`cer-molina-web-prod`): rama `main`, Firebase prod, Cloudinary
  `prod/cer-molina-segura`, dominio de CER. Admin real.
- Cada proyecto tiene su propia build y sus variables. Nunca se cruzan datos.
- Build: `pnpm sync:public && pnpm build` con `@astrojs/vercel`.
- `BASE_PATH="/"` y `SITE_URL` distinto en cada proyecto.
- Admin: en desarrollo, Deployment Protection o cuentas de prueba; en producción, Auth real y acceso
  limitado.
- Deploy Hooks por proyecto: el admin puede disparar el redeploy del entorno que corresponda después
  de publicar.
- Vercel crea previews por rama. Limitar las previews del proyecto de producción para no duplicar
  builds.
- Antes de conectar Vercel: HTTPS, cookies `Secure`, rate limit persistente y `/admin` fuera de
  buscadores.

### Imágenes

- Guardar en los datos públicos `publicId`, URL, `width`, `height` y `alt`.
- Servir con transformaciones de Cloudinary: `f_auto,q_auto` y anchos en `srcset`.
- No descargar originales al build. No duplicar optimización con `astro:assets`.
- `alt` obligatorio.

### Markdown de noticias

- Renderizar en build con `markdown-it` y `html: false`.
- Extraer `src/lib/markdown.ts` para servidor y tests.
- Estilos de artículo dentro del diseño B. No cargar EasyMDE en la web pública.

## Mapeo de datos y rutas

| Sección | Fuente | Ruta actual | Ruta nueva |
| --- | --- | --- | --- |
| Inicio | destacados, noticias recientes | `/` | `/` |
| Galería de gatos | 14 en adopción | `/adopciones/gatos` | igual |
| Adoptados | 103 adoptados | muestra actual en la misma página | apartado propio, 20 por página |
| Memoria | Ernes | bloque actual | bloque propio de memoria |
| Ficha de gato | `cats` por slug | no existe | `/adopciones/gatos/[slug]` |
| Blog | `posts` | `/noticias` y `/noticias/[...slug]` | iguales, con slug de Firestore |
| Equipo | `team` | sección de `/sobre-nosotros` | igual, con «Pendiente de CER» |
| Recursos | `resources` sección `recursos` | `/recursos` | igual, solo activos con URL |
| Voluntariado | `resources` sección `voluntariado` | `/voluntariado` | igual, solo activos con URL |
| Privacidad | nueva página | no existe | `/privacidad` |
| Contacto, socios, donaciones, colonias | estático | sin cambios | sin cambios |

Visibilidad:

- Gatos: solo publicados y no archivados. `available` en adopción, `adopted` en historial,
  `memory` en memoria, `foster` en acogida.
- Noticias: solo publicadas, orden descendente por fecha.
- Equipo: solo publicados; sin nombre o foto se muestra «Pendiente de CER».
- Recursos: solo activos y con URL. Los pendientes no se muestran.

## Diseño

- Referencia: `prototypes/web/` (B · Casa de acogida) y `DESIGN.md`.
- Portar la dirección a componentes Astro y tokens de `src/styles/global.css`. No copiar CSS a
  ciegas.
- Mantener la identidad: crema, papel, granate, dorado escaso, Montserrat, radios grandes, botones
  píldora, foto primero.
- Revisar todas las páginas: inicio, adopciones, galería, ficha, noticias, artículo, sobre nosotros,
  colonias, voluntariado, socios, donaciones, recursos, contacto, gracias, privacidad y 404.
- Responsive 390, 768 y 1440. Cero scroll horizontal. Un `h1` visible por página.

## Fases

### Fase 0 · Specs y decisiones

- Confirmar este brief.
- Crear `specs/0.3.0/01-datos-publicos.md`, `02-diseno-b.md`, `03-ficha-gato.md`,
  `04-publicacion-vercel.md` y `05-privacidad.md`.
- Aprobarlas antes de tocar código.

### Fase 1 · Capa de datos pública

- Esquemas, `sync-public.ts` y tests.
- Sustituir las fuentes locales por los datos generados sin cambiar todavía el diseño.
- Verificar 118 gatos, 4 noticias, 10 roles y 7 recursos, y que no se filtra nada no publicado.

### Fase 2 · Galería, adoptados y ficha

- 14 en adopción en la galería principal.
- Apartado de adoptados con los 103 y bloque de memoria con Ernes.
- Ficha `/adopciones/gatos/[slug]` con foto, galería, estado, sexo, edad, carácter e historia.
- Metadatos sociales y enlaces desde la galería.

### Fase 3 · Diseño B

- Portar el prototipo aprobado a todas las páginas.
- Ajustar tokens, tipografía, composición y fotos.
- Revisión visual delegada y capturas a 390/1440.

### Fase 4 · Privacidad y textos legales

- Crear `/privacidad` a partir de `docs/privacidad-borrador.md`, con el texto revisado por CER.
- Enlazarla desde el pie antes de publicar.
- Revisar aviso de cookies solo si se añaden analíticas; hoy no hay.

### Fase 5 · Publicación y Vercel

- Dos proyectos Vercel (dev y prod), cada uno con web y admin en la misma build.
- Configurar `@astrojs/vercel`, `BASE_PATH="/"`, `SITE_URL` y las variables del admin.
- Probar el build con los datos del entorno y el login del admin en la URL de Vercel.
- Revisar HTTPS, cookies, rate limit y que `/admin` no se indexe.
- Documentar `sync:public` + commit + push y dejar preparado un Deploy Hook.

### Fase 6 · Limpieza y cierre

- Retirar los tres nombres inventados del equipo.
- Eliminar `src/assets/fichas_gatos` cuando la galería lea Cloudinary y el seed no dependa de la
  carpeta.
- Revisar textos, fotos, edades y estados con CER.
- Redirects, SEO, sitemap, Open Graph y 404.
- Medir rendimiento y consumo de Cloudinary.

## Tests y aceptación

- `pnpm astro check`, `pnpm test` y `pnpm build` en verde.
- Tests del sync: solo contenido público, sin `users` ni `audit`, sin archivados.
- Tests de markdown con `html: false`.
- La web no importa `firebase-admin` ni el SDK cliente de Firebase.
- Galería, adoptados paginados de 20 en 20, ficha, blog, equipo y recursos muestran los datos del entorno.
- Equipo sin nombre muestra «Pendiente de CER».
- Recursos sin URL no aparecen.
- `/privacidad` existe y está enlazada.
- Las URLs actuales siguen funcionando o redirigen.
- Cero scroll horizontal a 390, 768 y 1440; un `h1`; alt en imágenes.
- El admin sigue funcionando igual.
- CI ejecuta check y test; el build real lo valida Vercel con el entorno correspondiente.
- El flujo local y el de Vercel están documentados en `docs/setup-produccion.md`.

## Riesgos

- **Datos de build**: si Firestore falla o el sync genera un JSON inválido, el build falla. Validar con Zod y usar un fixture en CI.
- **Filtrado de contenido**: filtrar en el sync, no en las páginas.
- **Imágenes**: no duplicar optimización entre Cloudinary y Astro.
- **Slugs**: cambiarlos rompe enlaces. Mantener los actuales.
- **Equipo**: los nombres reales deben venir de CER; no inventar.
- **Privacy**: el texto legal debe aportarlo CER; no inventar cláusulas.
- **Vercel y admin**: un solo proyecto con `@astrojs/vercel`. El admin queda expuesto en la misma
  URL; hay que revisar login, rate limit, cookies y variables antes de publicar.
- **Base**: en Vercel el sitio va en `/`; hay que probar `getPath()` y las rutas de imágenes.
- **Alcance**: rediseño + datos + ficha + Vercel es grande. No mezclar con cambios del admin salvo
  integración mínima.

## Preguntas que quedan

1. ¿Nombre del proyecto Vercel y cuenta con la que se crea?
2. ¿Cuándo se conecta el dominio propio y quién tiene acceso al DNS?
3. ¿CER confirma los datos de la plantilla de privacidad (NIF, domicilio, plazos y proveedores)?
4. ¿Nombre del proyecto Firebase de producción?
5. ¿SMTP de Google Workspace, proveedor transaccional o enlace manual de momento?
6. ¿Dónde se guardan los backups de producción?
7. ¿Se mantiene el CI de GitHub para PRs a `main` o se quita también?
8. ¿Se conservan los gatos, noticias y recursos sembrados o se vacía la base para que CER llene
   desde cero?

## Prompt para la nueva sesión

> Actúa como desarrollador senior full-stack en `/home/jhonnyc/Dev/projects/personal-works/cer-molina-ser`,
> rama `feat/web-publica-0.3.0`. Lee `AGENTS.md`, `docs/brief-web-0.3.0.md`, `docs/arquitectura.md`,
> `docs/backoffice.md`, `docs/privacidad-borrador.md`, `DESIGN.md` y `prototypes/web/`. El backoffice 0.2.0 está en `develop` y no
> se toca salvo lo imprescindible. El objetivo es conectar la web pública al contenido de Firestore,
> aplicar el diseño B, crear la ficha pública y preparar Vercel, probando todo en localhost. Sigue
> el flujo SDD: crea las specs de 0.3.0 que correspondan a este brief, déjalas en `proposed` y
> espera mi aprobación antes de escribir código. No inventes contenido, nombres ni textos legales.
> Usa `getPath()` y mantén la base `/`.
