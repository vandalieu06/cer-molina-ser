# Puesta en marcha en producción

Runbook para pasar de local a Vercel y de Firebase dev a Firebase prod. Aún no se ejecuta: sirve
para saber qué falta y en qué orden. Nada de esto se hace hasta que las specs de 0.3.0 estén
aprobadas.

## 0. Antes de conectar Vercel

El proyecto actual compila con `@astrojs/node` porque el admin tiene páginas SSR. Para Vercel hace
falta:

- `@astrojs/vercel` como adaptador de producción y `@astrojs/node` en local, seleccionados por
  configuración o variable de entorno.
- `BASE_PATH="/"` y `SITE_URL` con la URL de Vercel. `getPath()` absorbe el cambio.
- Snapshot público generado con `pnpm sync:public` y versionado.
- `/privacidad` creada y enlazada.
- `/admin` con `noindex` y rate limit revisado antes de exponerlo.
- `pnpm astro check`, `pnpm test` y `pnpm build` en verde.

## 1. Vercel

### Crear el proyecto

1. Importar el repositorio `vandalieu06/cer-molina-ser` en Vercel.
2. Framework: **Astro**. Root: la raíz del repo. Build: `pnpm build`. Install: `pnpm install`.
3. No configurar salida manual: la gestiona el adaptador de Vercel.
4. Variables de entorno (Production y Preview): las de Firebase prod y Cloudinary, más
   `BASE_PATH=/`, `SITE_URL=https://<proyecto>.vercel.app` y `ADMIN_INSECURE_COOKIE=0`.
5. Primer despliegue y revisar logs.

### Dominio

- Añadir el dominio de CER en Vercel > Settings > Domains.
- Copiar los registros DNS que indique Vercel y aplicarlos en el proveedor del dominio.
- Actualizar `SITE_URL` al dominio final y redesplegar.
- Verificar HTTPS y que las cookies del admin funcionan en el dominio real.

### Después del despliegue

- Web pública: portada, galería, ficha, noticias, equipo, recursos y privacidad.
- Admin: login, panel, contenido y actividad.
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

- El workflow de GitHub Pages (`deploy.yml`) se ha eliminado: Vercel es el destino.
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
- [ ] Snapshot público generado y versionado.
- [ ] Web lee el snapshot, no los archivos locales.
- [ ] Diseño B aplicado y revisado a 390/768/1440.
- [ ] Ficha pública de gato y apartado de adoptados paginado de 20 en 20.
- [ ] Equipo con «Pendiente de CER» cuando falte nombre.
- [ ] Recursos sin URL ocultos.
- [ ] `/privacidad` revisada y enlazada.
- [ ] Proyecto Vercel, dominio y variables configurados.
- [ ] Firebase prod con reglas, Auth y primer admin.
- [ ] Cloudinary prod con prefijo `prod/` y clave de solo subida.
- [ ] Admin accesible solo para las cuentas autorizadas y fuera de buscadores.
- [ ] Backups programados y restauración probada.
- [ ] Sin secretos en el bundle ni en Git.
- [ ] CI de PR a main en verde.
