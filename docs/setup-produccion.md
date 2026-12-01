# Puesta en marcha en producción

Runbook para pasar de local a Vercel y de Firebase dev a Firebase prod. Aún no se ejecuta: sirve
para saber qué falta y en qué orden. Nada de esto se hace hasta que las specs de 0.3.0 estén
aprobadas.

## Estado actual

- Proyecto dev: `cer-molina-web-dev`, Production Branch `develop`.
- URL de la app dev: `https://cer-molina-web-dev-three.vercel.app/`.
- Deployment Protection: activo, con 1 bypass.
- Variables de entorno: configuradas en Production con Firebase dev y Cloudinary dev.
- CLI de Vercel: instalado.
- Producción: no creada todavía.

## 0. Antes de conectar Vercel

El proyecto actual compila con `@astrojs/node` porque el admin tiene páginas SSR. Para Vercel hace
falta:

- `@astrojs/vercel` como adaptador de producción y `@astrojs/node` en local, seleccionados por
  configuración o variable de entorno.
- `BASE_PATH="/"` y `SITE_URL` con la URL de Vercel. `getPath()` absorbe el cambio.
- Datos públicos generados por entorno con `pnpm sync:public`. No se commitean.
- `/privacidad` creada y enlazada.
- `/admin` con `noindex` y rate limit revisado antes de exponerlo.
- `pnpm astro check`, `pnpm test` y `pnpm build` en verde.

## 1. Vercel

### Dos proyectos

| | Desarrollo | Producción |
| --- | --- | --- |
| Proyecto | `cer-molina-web-dev` | `cer-molina-web-prod` |
| Rama de producción | `develop` | `main` |
| Firebase | proyecto dev | proyecto prod |
| Cloudinary | `dev/cer-molina-segura` | `prod/cer-molina-segura` |
| URL | `*.vercel.app` | dominio de CER |
| Admin | pruebas, protegido | real, acceso limitado |

- En el proyecto dev, el entorno **Production** de Vercel corresponde a la rama `develop` y usa
  datos de desarrollo. El nombre «Production» no significa datos reales.
- Las previews de otras ramas son opcionales. Si no se usan, se pueden desactivar; si se usan, hay
  que añadir las mismas variables de dev al entorno Preview.
- Cada proyecto tiene su propia build y sus propias variables. Nunca se cruzan.
- Build en ambos: `pnpm sync:public && pnpm build`.
- En desarrollo, activar **Deployment Protection** para que el admin no quede abierto.
- En producción, el admin usa Auth real y solo las cuentas autorizadas.
- Crear un **Deploy Hook** por proyecto. El admin podrá disparar el redeploy del entorno que
  corresponda después de publicar.
- Vercel crea previews por rama. Limitar las del proyecto de producción para no duplicar builds.

### Crear los proyectos

1. Importar `vandalieu06/cer-molina-ser` dos veces en Vercel.
2. Proyecto dev: Production Branch `develop`. Proyecto prod: Production Branch `main`.
3. Framework: **Astro**. Root: la raíz. Install: `pnpm install --frozen-lockfile`. Build:
   `pnpm sync:public && pnpm build`.
4. No configurar salida manual: la gestiona el adaptador de Vercel.
5. Variables por proyecto:
   - Dev: Firebase dev, Cloudinary dev, `BASE_PATH=/`, `SITE_URL=https://<dev>.vercel.app`,
     `ADMIN_INSECURE_COOKIE=0`, `PUBLIC_RESOURCE_PLACEHOLDERS=1` (solo dev) y
     `VERCEL_DEPLOY_HOOK_URL=<hook del proyecto>`.
   - Prod: Firebase prod, Cloudinary prod, `BASE_PATH=/`, `SITE_URL=https://<dominio>`,
     `ADMIN_INSECURE_COOKIE=0` y `VERCEL_DEPLOY_HOOK_URL=<hook del proyecto>`. Nunca
     `PUBLIC_RESOURCE_PLACEHOLDERS`.
6. Deploy Hook por proyecto: Settings > Git > Deploy Hooks, rama de producción del proyecto.
   Guardar la URL como `VERCEL_DEPLOY_HOOK_URL`. El botón «Actualizar web» la usa.
7. Primer despliegue de cada proyecto y revisar logs.

### Protección y pruebas del proyecto dev

- Deployment Protection está activo. No lo desactives si puedes evitarlo.
- Crear un **Protection Bypass for Automation** en Vercel > Settings > Deployment Protection.
- Guardar el secreto en `.env` local como `VERCEL_AUTOMATION_BYPASS_SECRET`. No se commitea.
- Para pruebas automatizadas, enviar la cabecera `x-vercel-protection-bypass` con ese valor.
- Para una persona sin cuenta de Vercel, usar un enlace con
  `?x-vercel-protection-bypass=<token>&x-vercel-set-bypass-cookie=true` o añadirla como Viewer al
  equipo de Vercel. El token da acceso a todo el deployment, así que se rota al terminar las
  pruebas.

### Dominio

- Solo para el proyecto de producción. Añadir el dominio de CER en Vercel > Settings > Domains.
- Copiar los registros DNS que indique Vercel y aplicarlos en el proveedor del dominio.
- Actualizar `SITE_URL` al dominio final y redesplegar.
- Verificar HTTPS y que las cookies del admin funcionan en el dominio real.
- El proyecto de desarrollo se queda en la URL `*.vercel.app`.

### Después del despliegue

- Web pública: portada, galería, ficha, noticias, equipo, recursos y privacidad.
- Admin: login, panel, contenido y actividad.
- Repetir en dev con datos de desarrollo y en prod con datos reales.
- `robots.txt` y `noindex` en `/admin`.
- Comprobar que no hay secretos en el bundle público.

## 2. Firebase de producción

1. Crear el proyecto `cer-molina-de-segura` (o el nombre que elija CER).
2. Firestore en `europe-southwest1`, edición Standard.
3. Authentication > Email/Password activo. Sin registro público.
4. Generar una cuenta de servicio con permisos mínimos y descargar el JSON.
5. Copiar `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` y
   `FIREBASE_WEB_API_KEY` a las variables de Vercel.
6. Desplegar reglas e índices:
   ```sh
   firebase deploy --only firestore:rules,firestore:indexes --project cer-molina-de-segura
   ```
7. Crear el primer administrador contra producción:
   ```sh
   FIREBASE_PROJECT_ID=... pnpm user:create --email ... --name "..." --role admin
   ```
8. No sembrar contenido de demo. CER introduce sus fichas, noticias, equipo y recursos.
9. Revisar plantillas de Auth: nombre del remitente, reply-to y dominio de los enlaces de acción.

## 3. Cloudinary

- Se usa la **misma cuenta** con prefijo de producción: `prod/cer-molina-segura`.
- El guard actual solo permite `dev/...`. Hay que ampliarlo en 0.3.0 para aceptar `prod/...` y
  rechazar cualquier otra raíz.
- Separar carpetas: `prod/cer-molina-segura/{cats,posts,team}`.
- Crear una API Key de producción con permiso solo de subida. Las tareas de borrado se hacen con
  otra clave administrativa y nunca desde el navegador.
- No reutilizar assets de `dev/` en producción.

## 4. Privacidad

Completar `docs/privacidad-borrador.md` con:

- NIF de la asociación.
- Domicilio social completo.
- Plazos de conservación de contacto, adopciones, voluntariado y socios.
- Si hay formularios de socios o datos bancarios.
- Proveedores reales: Web3Forms, Google Forms, Vercel, Cloudinary, Firebase.
- Confirmar que no hay analítica ni cookies de seguimiento.
- Fecha de última actualización.
- Revisión legal por parte de CER.

## 5. Invitaciones y correo

Firebase Auth **no permite configurar un SMTP propio** para sus correos de restablecimiento. Solo
permite personalizar el nombre del remitente, el reply-to y el dominio de las acciones. El «from»
sigue siendo una dirección de Firebase.

Opciones para que los correos salgan con el nombre de CER:

1. **SMTP propio con Google Workspace** (recomendado si ya tienen correo con dominio):
   - Generar el enlace de restablecimiento con el Admin SDK, como ya hace la invitación.
   - Enviarlo con Nodemailer usando `smtp.gmail.com`, puerto 465/587 y una contraseña de aplicación
     de la cuenta de CER (requiere verificación en dos pasos), o OAuth2 de Google.
   - Variables: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `MAIL_FROM_NAME`.
   - Límites de Google: unos 500 destinatarios al día en Workspace y menos en Gmail personal.
2. **Proveedor transaccional** (Resend, Brevo, Postmark) con el dominio de CER y registros SPF/DKIM.
   Mejor entregabilidad y más control, pero requiere configurar DNS.
3. **Seguir con el enlace manual** mientras no haya dominio ni SMTP.

Para producción se recomienda la opción 1 si CER ya tiene Google Workspace, y migrar a la opción 2
cuando el dominio esté en Vercel.

## 6. Backups de producción

- **Desarrollo**: `pnpm backup` ya guarda un JSON en `~/backups/cer-molina-segura/`.
- **Producción**:
  - Ejecutar el mismo script con la cuenta de servicio de prod y una ruta distinta, por ejemplo
    `~/backups/cer-molina-prod/`.
  - Programar una tarea diaria con cron o systemd en una máquina de confianza. Vercel no sirve para
    esto porque el sistema de archivos es efímero.
  - Retención: 7 copias diarias, 4 semanales y 6 mensuales.
  - Cifrar las copias y guardarlas fuera del repo y de la máquina, por ejemplo en un disco externo
    o en un almacenamiento cifrado.
  - Probar una restauración completa en un proyecto de staging una vez al trimestre.
  - Si en el futuro se pasa a Blaze, valorar exportaciones nativas de Firestore a Cloud Storage.
- Nunca guardar copias con datos personales en Git.

## 7. GitHub y Docker

- GitHub Pages se ha retirado por completo: no hay workflow, no hay `github.io` en la config y no
  se mantiene el subpath `/cer-molina-ser`. La base es `/` en local, Vercel y Docker. CI se mantiene
  solo para PRs a `main` y ejecución manual.
- El workflow de CI (`ci.yml`) se mantiene solo para PRs a `main` y ejecución manual. No despliega.
- Docker/Dokploy se puede retirar cuando Vercel esté estable. Hasta entonces queda como respaldo.

## 8. Contenido

- El equipo de desarrollo queda con una sola ficha: **Jhonny · Desarrollo web y apoyo informático**.
  Los diez roles anteriores se han borrado; `pnpm seed --only=team` puede recrearlos si CER los
  necesita.
- Los gatos, noticias y recursos sembrados se mantienen: son datos reales del repositorio, no
  contenido inventado. CER puede editarlos o archivarlos desde el panel.
- Si se quiere una base vacía para que CER empiece de cero, hay que confirmarlo antes de borrar.
- No hay analítica ni cookies de seguimiento. La política de privacidad debe reflejarlo.

## 9. Checklist antes de lanzar

- [ ] Specs de 0.3.0 aprobadas.
- [ ] Snapshot público generado en cada build y no commiteado.
- [ ] Web lee el snapshot, no los archivos locales.
- [ ] Diseño B aplicado y revisado a 390/768/1440.
- [ ] Ficha pública de gato y apartado de adoptados paginado de 20 en 20.
- [ ] Equipo con «Pendiente de CER» cuando falte nombre.
- [ ] Recursos sin URL ocultos en producción; PDF de ejemplo solo en dev.
- [ ] `/privacidad` revisada y enlazada.
- [ ] Botón «Actualizar web» probado con el Deploy Hook.
- [ ] Dos proyectos Vercel (dev y prod) con ramas y variables separadas.
- [ ] Dominio configurado en producción.
- [ ] Firebase prod con reglas, Auth y primer admin.
- [ ] Cloudinary prod con prefijo `prod/` y clave de solo subida.
- [ ] Admin accesible solo para las cuentas autorizadas y fuera de buscadores.
- [ ] Backups programados y restauración probada.
- [ ] Sin secretos en el bundle ni en Git.
- [ ] CI de PR a main en verde.
