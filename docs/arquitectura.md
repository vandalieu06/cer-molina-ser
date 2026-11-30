# Arquitectura técnica

Estado real del proyecto tras la versión **0.2.0**. La web pública sigue siendo estática y se
publica igual que antes; el backoffice es un entorno local que aún no se despliega.

## Stack

| Capa | Tecnología | Uso actual |
| --- | --- | --- |
| Framework | **Astro 7** | Web pública estática y backoffice con renderizado bajo demanda |
| Estilos | **Tailwind CSS v4** | Tokens en `src/styles/global.css`; el admin añade `src/styles/admin.css` |
| Servidor local | **`@astrojs/node`** | Ejecuta `/admin` y las acciones en local; salida en `dist-server/` |
| Base de datos | **Cloud Firestore** | Proyecto de desarrollo `cer-molina-de-segura-dev` |
| Autenticación | **Firebase Auth** | Login por REST y cookies de sesión con el Admin SDK |
| Media | **Cloudinary** | Subida directa firmada; no se usa Firebase Storage |
| Editor | **EasyMDE + markdown-it** | Solo en el editor de noticias del admin |
| Tests | **Vitest** | Esquemas, slugs, markdown, permisos y estados |
| Publicación | **GitHub Pages** y Docker | Solo la web pública (`dist/`) |

## Paquetes

- `firebase-admin`: servidor exclusivamente. Inicialización perezosa para que el build sin
  credenciales no falle.
- `@astrojs/node`: adaptador local del admin.
- `easymde` y `markdown-it`: editor y render seguro con `html: false`.
- `zod` (a través de `astro/zod`): validación de formularios y documentos.
- `tsx`: scripts de Node (`create-user`, `seed`, `backup`, `env:check`).
- `vitest`: tests puros, sin navegador ni Firestore.

No se instala el SDK cliente de Firebase, ni React, ni un editor WYSIWYG.

## Flujos

### Web pública

1. `pnpm build` genera `dist/` con las páginas estáticas de siempre.
2. GitHub Pages y Docker publican solo `dist/`.
3. La web sigue leyendo `src/content/blog` y `src/assets/fichas_gatos`: **no** consulta Firestore
   en 0.2.0.
4. La conexión de datos, el rediseño B y la ficha pública son 0.3.0.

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

- `pnpm build` deja la web pública en `dist/` y el servidor del admin en `dist-server/`.
- `pnpm preview` sirve el build con el adaptador de Node.
- GitHub Pages y Docker **no** publican `dist-server/`: el admin no está expuesto.
- Vercel, la caché con tags y los Deploy Hooks quedan para 0.3.0. No están implementados.

## Límites

- Firestore Spark: lecturas y escrituras diarias limitadas. El admin hace pocas consultas y la web
  pública aún no lee Firestore.
- Cloudinary Free: 25 créditos al mes. Las fotos se comprimen antes de subir y se usan
  transformaciones estándar para no multiplicar variantes.
- El panel está pensado para una protectora pequeña: listados en memoria y paginación simple.
