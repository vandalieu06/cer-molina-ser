# Backoffice de CER Molina Segura

Guía del panel interno. Se ejecuta en **local** con `@astrojs/node` y se despliega en el proyecto
**dev** de Vercel con `@astrojs/vercel`, detrás de Deployment Protection. La web pública es estática
y lee un snapshot generado desde Firestore.

## Qué incluye

- Login real contra Firebase Auth con cookie de sesión `__session`.
- Roles de administración y editora, con `users/{uid}` como fuente de verdad.
- Gestión de gatos, noticias, equipo, recursos y usuarios.
- Subida de imágenes a Cloudinary con firma desde el servidor.
- Editor de noticias en markdown con EasyMDE y vista previa segura.
- Auditoría mínima en la colección `audit`.
- Botón «Actualizar web» para lanzar el rebuild de Vercel con el contenido actual.

## Arquitectura

- **Astro 7** en modo estático, con las páginas del admin renderizadas bajo demanda.
- **`@astrojs/node`** en local. El build separa la salida:
  - `dist/` contiene la web pública.
  - `dist-server/` contiene el servidor del admin y no se publica.
- **`@astrojs/vercel`** en Vercel: genera `.vercel/output` y sirve el admin como funciones.
- **Firebase Admin SDK** solo en servidor. El navegador nunca recibe credenciales de Firebase.
- **Firestore** y **Firebase Auth** del proyecto de desarrollo `cer-molina-de-segura-dev`.
- **Cloudinary** como única media. No se usa Firebase Storage.
- El admin vive en `/admin`; la base es `/` en todos los entornos.

Las reglas de Firestore están en **deny total** para el cliente: todo pasa por el servidor.

## Datos públicos y rebuild

- La web pública no lee Firestore: lee `src/data/public/`, generado por `pnpm sync:public`.
- En local, ejecuta `pnpm sync:public` antes de `pnpm dev` o `pnpm build`.
- En Vercel, `vercel.json` ejecuta `pnpm sync:public && pnpm build` en cada deploy.
- Después de publicar o cambiar contenido, pulsa **Actualizar web** en la barra superior. Llama a
  `VERCEL_DEPLOY_HOOK_URL` y la web se actualiza en 1 o 2 minutos.
- El botón tiene un cooldown de dos minutos para no encadenar builds.

## Requisitos

- Node 24 y pnpm 12.
- Proyecto Firebase de desarrollo con Firestore y Auth email/password activos.
- Cuenta de Cloudinary con una API Key que tenga permiso de subida (`create`).

## Variables de entorno

Copia `.env.example` a `.env` y rellena:

| Variable | Dónde se obtiene |
| --- | --- |
| `FIREBASE_PROJECT_ID` | JSON de la cuenta de servicio |
| `FIREBASE_CLIENT_EMAIL` | JSON de la cuenta de servicio |
| `FIREBASE_PRIVATE_KEY` | JSON de la cuenta de servicio |
| `FIREBASE_WEB_API_KEY` | Configuración del proyecto en Firebase |
| `CLOUDINARY_CLOUD_NAME` | Dashboard de Cloudinary |
| `CLOUDINARY_API_KEY` | Dashboard de Cloudinary |
| `CLOUDINARY_API_SECRET` | Dashboard de Cloudinary |
| `CLOUDINARY_FOLDER_PREFIX` | `dev/cer-molina-segura` en desarrollo |

Detalles:

- La cuenta de servicio se genera en **Configuración del proyecto > Cuentas de servicio**.
- La clave privada va entre comillas y en una sola línea, con los saltos como `\n` literales.
  El código los normaliza.
- Usa una clave de Cloudinary con permiso de subida. Si solo tiene lectura, la API responde 401
  o 403 al subir.
- `.env` está ignorado por Git. No lo commitees.
- Comprueba todo con:

```sh
pnpm env:check
```

## Primer usuario

El panel no tiene registro público. La primera cuenta se crea por script:

```sh
pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role admin
```

El script crea el usuario en Firebase Auth y su documento en `users/{uid}`. Si no pasas
`--password`, genera una contraseña temporal y la guarda en `.secrets/first-admin.password`
(permisos 600, ignorado por Git). Borra ese archivo cuando la hayas usado y cambia la contraseña.

Una cuenta de Auth sin documento en `users/{uid}` no puede entrar, y una cuenta con
`active: false` tampoco.

## Acceso y roles

- URL local: `http://localhost:4321/admin`.
- **Administración**: todo, incluidos usuarios, publicación y archivado.
- **Editora**: crea y edita contenido, publica y despublica, y activa recursos. No archiva y no
  entra en Usuarios ni en Actividad.
- El rol se lee en cada petición. Al cambiarlo se revocan los tokens y la sesión anterior deja de
  valer por `checkRevoked`.
- La última cuenta de administración activa no puede degradarse ni desactivarse, ni desde la UI
  ni desde el servidor.

## Invitaciones

En **Usuarios > Invitar a una persona**:

1. Se crea la cuenta en Firebase Auth sin contraseña.
2. Se crea el documento `users/{uid}` con el rol elegido.
3. Se genera un enlace de restablecimiento que se muestra **una sola vez** en pantalla.

Copia el enlace y envíalo a la persona por el canal que uséis. No se envía ningún correo
automático. Si el correo ya existe, la invitación se rechaza.

## Contenido

### Gatos

- Fichas con estado `available`, `adopted`, `foster` o `memory`.
- Foto principal 4:5 y galería de hasta 4 fotos.
- Publicado u oculto, destacado y orden.
- Archivar conserva la ficha (`archived: true`) y la saca de los listados.
- La vista previa reproduce la tarjeta B dentro del panel.

### Noticias

- Markdown como fuente de verdad, con EasyMDE y barra propia.
- Portada 16:9 obligatoria para publicar.
- Se puede guardar como borrador y publicar después.
- El HTML crudo no se ejecuta: `markdown-it` se usa con `html: false`.

### Equipo

- Los diez roles reales vienen del seed, sin nombres ni fotos inventados.
- El nombre y la foto son opcionales; la tarjeta muestra «Pendiente de CER» si faltan.
- Estado derivado: publicado, pendiente o borrador.

### Recursos

- Sección Recursos o Voluntariado.
- Solo enlaces externos: no se suben PDF.
- Un recurso sin URL queda pendiente y no debe activarse hasta tener enlace.
- Icono elegido de una lista cerrada.

### Usuarios

- Invitación, cambio de rol, activación y desactivación, revocación de sesiones.
- Protección del último administrador activo.

## Cloudinary

- La cuenta usa **dynamic folders**, así que el `public_id` por sí solo no crea carpetas. El
  servidor firma y envía `folder` y `public_id` por separado.
- Raíz de desarrollo: `dev/cer-molina-segura/`, visible como carpeta real en el Media Library.
- Subcarpetas reales: `cats/`, `posts/`, `team/`.
- La subida es directa desde el navegador con una firma generada en el servidor. El secreto no
  sale del servidor.
- El navegador redimensiona a un máximo de 1600 px y comprime a WebP antes de subir.
- Las miniaturas usan transformaciones `c_fill` y `f_auto,q_auto`.
- Los `public_id` del seed son deterministas, así que repetir el seed sobrescribe el mismo asset
  dentro de su carpeta y no duplica imágenes.

## Seed

Carga el contenido real del repositorio:

```sh
pnpm seed                 # crea lo que falta, no sobrescribe
pnpm seed --update        # actualiza metadatos de lo ya sembrado
pnpm seed --only=posts    # cats | posts | team | resources
pnpm seed --limit=5       # pruebas
pnpm seed --dry-run       # enseña el plan sin escribir
```

Datos que siembra:

- 118 gatos: 14 en adopción con metadatos, 103 adoptados y Ernes en memoria. Los nombres salen de
  los archivos reales; el slug duplicado `noa` se resuelve como `noa-adoptada`.
- 4 noticias con sus slugs originales.
- 10 roles de equipo sin nombres.
- 7 recursos con URL vacía y sin activar.

## Backups

```sh
pnpm backup
```

Guarda un JSON con las colecciones del proyecto de desarrollo en
`~/backups/cer-molina-segura/`, fuera del repositorio y con permisos 600. Contiene correos, así
que no se commitea.

Restauración (sobrescribe los documentos que estén en la copia):

```sh
pnpm backup --restore ~/backups/cer-molina-segura/<archivo>.json --yes
```

## Comandos

| Comando | Uso |
| --- | --- |
| `pnpm dev` | Desarrollo con admin en `/admin` |
| `pnpm sync:public` | Genera el snapshot público desde Firestore |
| `pnpm env:check` | Diagnóstico de variables, Firebase, Auth y Cloudinary |
| `pnpm user:create --email ... --name ... --role ...` | Primera cuenta |
| `pnpm seed` | Contenido real |
| `pnpm test` | Tests puros con Vitest |
| `pnpm test:watch` | Tests en modo vigilancia |
| `pnpm astro check` | Typecheck |
| `pnpm build` | Build de la web pública y del servidor del admin |
| `pnpm preview` | Sirve el build con el adaptador de Node |
| `pnpm backup` | Copia de Firestore de desarrollo |

El admin lee `.env` en tiempo de ejecución, no al compilar. `dist-server/` no contiene claves y el
CI puede compilar sin credenciales. `pnpm build` limpia `dist-server/` antes de compilar para no
dejar restos antiguos; `pnpm preview` lee `.env` desde la raíz del proyecto al arrancar.

## Rebuild de la web

- Crea un **Deploy Hook** en Vercel: Settings > Git > Deploy Hooks, rama `develop`, nombre
  `admin-rebuild`.
- Guarda la URL como `VERCEL_DEPLOY_HOOK_URL` en el entorno de Production del proyecto dev y en
  `.env` local si vas a probarlo.
- El botón «Actualizar web» del Topbar la usa. Si falta la variable, el panel muestra un error claro.
- El hook es un secreto de servidor: no lo pongas en código ni lo imprimas.

## Errores frecuentes

- **`FIREBASE_PRIVATE_KEY` inválida**: revisa que esté en una línea y con `\n` escapados.
- **Cloudinary 401/403 al subir**: la API Key no tiene permiso `create` o es de otra cuenta.
- **`5 NOT_FOUND` en Firestore**: la base de datos no existe en ese proyecto o está en otra región.
- **La sesión no se mantiene en Safari local**: prueba Chrome o pon `ADMIN_INSECURE_COOKIE=1` en
  `.env`; el resto de navegadores acepta cookies `Secure` en `localhost`.
- **El admin redirige al login en bucle**: revisa que exista `users/{uid}` y que `active` sea
  `true`.
- **Cambios que no se ven tras editar**: reinicia `pnpm dev`. Vite puede quedarse con el module
  runner cerrado tras muchos cambios.
- **Rutas rotas**: el admin también usa `getPath()`; no escribas rutas a mano.
- **La web no refleja un cambio**: pulsa «Actualizar web» o revisa `VERCEL_DEPLOY_HOOK_URL`. Si el
  build falla, el error está en el log de Vercel.
- **Faltan datos públicos al arrancar**: ejecuta `pnpm sync:public`.
- **`ERR_REQUIRE_ESM` al abrir `/admin` en Vercel**: `firebase-admin@14` arrastra `jose@6` ESM.
  Este repo usa la rama 13, que trae `jose@4` CommonJS. No subas a 14 sin revisar ese árbol.
