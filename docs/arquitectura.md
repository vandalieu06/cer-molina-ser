# Arquitectura técnica

Estado real del proyecto en **0.3.0 (fase 1)**. La web pública sigue siendo estática, pero ya no
lee los archivos locales: se genera un snapshot público desde Firestore en cada build. El backoffice
se despliega en el proyecto dev de Vercel, detrás de Deployment Protection.

## Stack

| Capa | Tecnología | Uso actual |
| --- | --- | --- |
| Framework | **Astro 7** | Web pública estática y backoffice con renderizado bajo demanda |
| Estilos | **Tailwind CSS v4** | Tokens en `src/styles/global.css`; el admin añade `src/styles/admin.css` |
| Servidor local | **`@astrojs/node`** | Ejecuta `/admin` y las acciones en local; salida en `dist-server/` |
| Servidor Vercel | **`@astrojs/vercel`** | Genera `.vercel/output`; `/admin` y las acciones van a funciones |
| Datos públicos | **Snapshot JSON** | `pnpm sync:public` lee Firestore y escribe `src/data/public/` (no se commitea) |
| Base de datos | **Cloud Firestore** | Proyecto de desarrollo `cer-molina-de-segura-dev` |
| Autenticación | **Firebase Auth** | Login por REST y cookies de sesión con el Admin SDK |
| Media | **Cloudinary** | Subida directa firmada; no se usa Firebase Storage |
| Editor | **EasyMDE + markdown-it** | Solo en el editor de noticias del admin |
| Tests | **Vitest** | Esquemas, slugs, markdown, permisos, datos públicos y rebuild |
| Publicación | **Vercel** | Proyecto dev `cer-molina-web-dev`; producción pendiente |

## Paquetes

- `firebase-admin`: servidor exclusivamente. Inicialización perezosa para que el build sin
  credenciales no falle.
- `@astrojs/node`: adaptador local del admin.
- `@astrojs/vercel`: adaptador de Vercel, con `imageService: false`.
- `easymde` y `markdown-it`: editor y render seguro con `html: false`.
- `zod` (a través de `astro/zod`): validación de formularios y documentos.
- `tsx`: scripts de Node (`create-user`, `seed`, `backup`, `env:check`, `sync:public`).
- `vitest`: tests puros, sin navegador ni Firestore.

No se instala el SDK cliente de Firebase, ni React, ni un editor WYSIWYG.

## Flujos

### Web pública

1. `pnpm sync:public` lee solo `cats`, `posts`, `team` y `resources` publicados y escribe el snapshot
   en `src/data/public/`.
2. `pnpm build` genera `dist/` con las páginas estáticas a partir de ese snapshot.
3. En Vercel, `vercel.json` ejecuta `pnpm sync:public && pnpm build` y el adaptador publica
   `.vercel/output`.
4. El navegador no consulta Firestore: recibe HTML estático y fotos de Cloudinary.
5. Para reflejar cambios, el admin usa el botón «Actualizar web», que llama a un Deploy Hook de
   Vercel y relanza el build en 1 o 2 minutos.

### Backoffice

1. El formulario de login envía correo y contraseña a `/api/auth/login`.
2. El servidor llama a Identity Toolkit con la Web API Key y obtiene un ID token.
3. El Admin SDK crea la cookie `__session` (HttpOnly, Secure, SameSite=Lax, 7 días).
4. El middleware verifica la cookie con `verifySessionCookie(cookie, true)` y lee `users/{uid}`.
5. Si la cuenta no existe, está desactivada o su rol no es válido, no hay acceso.
6. Los cambios se hacen con Astro Actions; el Admin SDK escribe en Firestore y en `audit/`.

### Imágenes

1. El navegador redimensiona a 1600 px y comprime a WebP.
2. Pide una firma a la acción `media.signUpload` (requiere sesión).
3. Sube el archivo directamente a Cloudinary con `api_key`, `timestamp`, `folder`, `public_id` y firma.
4. Guarda `public_id`, URL, dimensiones y texto alternativo en el documento.

La cuenta usa dynamic folders: `folder` y `public_id` se firman por separado para que el asset
quede en la carpeta real `dev/cer-molina-segura/<scope>`. El secreto de Cloudinary nunca sale del
servidor y el servidor rechaza cualquier carpeta o nombre fuera de la raíz de desarrollo.

## Modelo de datos

| Colección | Documento |
| --- | --- |
| `cats/{id}` | Nombre, slug, estado, sexo, edad, color, carácter, historia, foto principal, galería, alt, destacado, publicado, orden, archivado |
| `posts/{id}` | Título, slug, extracto, etiqueta, fecha `YYYY-MM-DD`, markdown, portada, alt, publicado, autor |
| `team/{id}` | Nombre opcional, rol, bio, foto, alt, publicado, orden |
| `resources/{id}` | Sección, título, descripción, URL, icono, activo, orden |
| `users/{uid}` | Correo, nombre visible, rol (`admin` o `editor`), activo, fechas |
| `audit/{id}` | Acción, colección, documento, actor y fecha |

Fechas editoriales en string `YYYY-MM-DD`. Marcas de tiempo del sistema con `Timestamp`.

## Seguridad

- Reglas de Firestore en **deny total** para el cliente. El Admin SDK las salta en el servidor.
- Sin registro público: una cuenta de Auth sin documento `users/{uid}` no entra.
- El rol se lee en cada petición, no en claims que puedan quedar obsoletos.
- Cambiar rol, desactivar o revocar invalida las sesiones con `revokeRefreshTokens`.
- La última administración activa no puede degradarse ni desactivarse.
- El admin responde con `Cache-Control: private, no-store` y `X-Frame-Options: DENY`.
- Los secretos viven en `.env`, ignorado por Git, y se leen en **tiempo de ejecución**. El build no
  los inyecta: `dist/` y `dist-server/` no contienen claves.
- El navegador solo recibe la API Key pública de Cloudinary, el timestamp, la firma y el
  `public_id` de la subida. El API secret y la cuenta de servicio de Firebase nunca salen del
  servidor.

## Build y despliegue

- `pnpm build` deja la web pública en `dist/` y el servidor del admin en `dist-server/` (local).
- En Vercel, `@astrojs/vercel` genera `.vercel/output`; `dist-server/` no se publica.
- `pnpm preview` sirve el build local con el adaptador de Node.
- El proyecto dev `cer-molina-web-dev` despliega la rama `develop`. `vercel.json` fija
  `pnpm sync:public && pnpm build` y las cabeceras de `/admin`.
- El botón «Actualizar web» del admin llama a `VERCEL_DEPLOY_HOOK_URL` y respeta un cooldown de dos
  minutos para no lanzar builds seguidos.
- La caché con tags y la ISR no están implementadas.

## Límites

- Firestore Spark: lecturas y escrituras diarias limitadas. La web pública solo lee en el build, no
  por visita.
- Cloudinary Free: 25 créditos al mes. Las fotos se comprimen antes de subir y se usan
  transformaciones estándar para no multiplicar variantes.
- El panel está pensado para una protectora pequeña: listados en memoria y paginación simple.
