# TODO de CER Molina Segura

Estado a 30 de noviembre de 2026. Rama `feat/backoffice-0.2.0`.
Lista viva de tareas pendientes. No sustituye a `docs/` ni a `specs/`.

## Índice

**0.2.0 · Verificación pendiente**

- Revisar filtros en los cuatro listados
- Revisar espaciado de mensajes
- Revisar login: foto nueva y aviso de error
- Probar la cuenta editora
- Confirmar carpetas de Cloudinary
- Fusionar la rama y cerrar la entrega

**0.2.0 · Deudas conocidas**

- Equipo público con nombres inventados
- Invitaciones sin correo
- Listados en memoria
- Rate limit en memoria
- Assets huérfanos al archivar
- Portada compartida en las noticias
- Recursos sin URL real
- Slug duplicado de Noa

**0.3.0 · Rediseño y web pública**

- Rediseño B
- Ficha pública de gato
- Conexión de datos a Firestore
- Equipo real en la web
- Caché y revalidación
- Slugs y redirecciones
- SEO, sitemap y Open Graph
- Rendimiento de imágenes

**0.3.0 · Backoffice, seguridad y operación**

- Hosting definitivo
- Cloudinary de producción
- Correo transaccional
- Paginación en Firestore
- Endurecer login y sesión
- Cabeceras y CSP
- Validar URLs de Cloudinary
- Observabilidad
- Backups de producción
- Tests de integración y E2E
- Accesibilidad con lector de pantalla

**1.0.0 · Primera versión estable**

- Dominio, correo y textos legales
- Revisión de contenido con CER

## 0.2.0 · Verificación pendiente de la entrega local

- [x] **Revisar los filtros corregidos en gatos, noticias, equipo y recursos**
  Corregido y medido a 1440 y 390: el buscador tiene un máximo de 520 px, las acciones van a la
  derecha alineadas con el campo y en móvil ocupan una fila completa. Pendiente tu visto bueno en
  gatos, noticias, equipo y recursos.

- [x] **Revisar el espaciado de los mensajes en todas las pantallas**
  Corregida la regla global que anulaba los márgenes de los párrafos, la barra de guardado y los
  avisos. Revisado el HTML de panel, gatos, noticias, equipo, recursos, usuarios y login. Pendiente
  tu visto bueno en el resto de pantallas.

- [x] **Revisar el login con la foto nueva y el aviso de error**
  La foto lateral es ahora `src/assets/photos_cer_molina/img-5353.webp` y el aviso de credenciales
  tiene icono y 20 px de separación con el campo. Revisión visual a 1440 y 390: PASS. Pendiente tu
  visto bueno.

- [ ] **Probar la cuenta editora**
  `editora@example.com` ya tiene contraseña temporal en `.secrets/editora-example.password`. Falta
  entrar y comprobar: no ve Usuarios, no puede publicar, no puede archivar, sí puede guardar
  contenido y recibe 403 al abrir `/admin/usuarios` a mano. Cambiar la contraseña si se va a quedar
  activa.

- [ ] **Confirmar las carpetas reales de Cloudinary**
  Los 119 assets están en `dev/cer-molina-segura/cats` y `posts`, con `asset_folder` correcto. Falta
  abrir el Media Library y confirmar que se ven dentro de las carpetas, y subir una foto nueva desde
  el editor para ver que cae en `cats`, `posts` o `team` y no en la raíz.

- [ ] **Fusionar la rama y cerrar la entrega**
  Hacer el merge directo de `feat/backoffice-0.2.0` a `develop`, cambiar la contraseña del
  administrador, borrar `.secrets/first-admin.password` y confirmar que GitHub Pages y Docker siguen
  publicando solo `dist/`.

## 0.2.0 · Deudas conocidas que no bloquean la entrega

- [ ] **Sustituir los tres nombres inventados del equipo público**
  `src/components/sobre-nosotros/Equipo.astro` mantiene María López, Juan Pérez y Ana Belén. Es una
  deuda de 0.1.0 y no se toca en 0.2.0. La sustitución por los diez roles reales y las personas que
  CER confirme es 0.3.0.

- [ ] **Enviar las invitaciones por correo**
  Hoy el enlace de restablecimiento se muestra una vez y se copia a mano. No hay proveedor de correo
  transaccional. Si el volumen crece, habrá que integrar uno con plantilla en español.

- [ ] **Paginar y filtrar en Firestore**
  Los listados cargan la colección completa y filtran en memoria. Con 118 fichas va sobrado; con
  miles de documentos habrá que paginar en Firestore y crear los índices necesarios.

- [ ] **Persistir el rate limit del login**
  El límite de intentos es un `Map` del proceso. Se reinicia con el servidor y no se comparte entre
  instancias. En producción hará falta un almacén externo o un servicio de protección.

- [ ] **Limpiar assets huérfanos de Cloudinary**
  Archivar no borra la imagen, que es intencionado. No hay un proceso automático que detecte assets
  sin documento asociado. Hoy la limpieza es manual.

- [ ] **Reemplazar la portada compartida de las noticias**
  Las cuatro entradas del blog usan la misma imagen de muestra. El seed la sube una vez. Cuando CER
  facilite portadas propias, hay que cambiarlas desde el editor.

- [ ] **Recibir y activar los enlaces de Recursos**
  Los siete documentos están pendientes y desactivados a propósito. Falta que CER entregue las URLs,
  activarlas y comprobar que abren.

- [ ] **Confirmar el nombre visible de las dos Noa**
  Una está en adopción y otra adoptada. La segunda usa el slug `noa-adoptada`. Conviene confirmar
  que el nombre visible de ambas es correcto antes de publicar la ficha pública.

## 0.3.0 · Rediseño y web pública

- [ ] **Rediseñar la web pública con la dirección B · Casa de acogida**
  Aplicar el lenguaje visual aprobado a portada, adopciones, colonias, voluntariado, socios,
  donaciones, recursos, noticias, contacto y 404. Mantener el contenido y el subpath
  `/cer-molina-ser`.

- [ ] **Crear la ficha pública de gato**
  Ruta `/adopciones/gatos/[slug]` con foto principal 4:5, galería, estado, sexo, edad, carácter y
  aviso de caso especial. Debe generar metadatos sociales y respetar el slug estable.

- [ ] **Conectar galería, blog, equipo y recursos a Firestore**
  Sustituir la lectura de `src/assets/fichas_gatos` y `src/content/blog` por datos de Firestore en
  el build estático. Definir qué se publica, el orden y qué pasa con lo archivado.

- [ ] **Mostrar el equipo real en la web**
  Leer los diez roles de `team`, con nombre y foto cuando existan. Si faltan, mostrar «Pendiente de
  CER» como en el admin.

- [ ] **Implementar caché con tags y revalidación**
  Definir la estrategia de caché pública e invalidar al publicar o archivar. Decidir entre
  revalidación por tags, ISR o rebuild programado.

- [ ] **Fijar slugs, redirecciones y compatibilidad**
  Definir la política de slugs para gatos, noticias y equipo, y redirecciones desde las URLs
  antiguas del blog y la galería sin romper enlaces existentes.

- [ ] **Completar SEO, sitemap y Open Graph**
  Canonical, títulos y descripciones por página, imagen social, sitemap y robots. Revisar que el
  subpath de GitHub Pages no duplique URLs.

- [ ] **Medir y presupuestar el rendimiento de imágenes**
  Medir LCP y peso de las páginas con fotos de Cloudinary, fijar anchos y formatos, y vigilar el
  consumo de créditos del plan free.

## 0.3.0 · Backoffice, seguridad y operación

- [ ] **Elegir el hosting definitivo del admin**
  Decidir Vercel u otra alternativa con `@astrojs/vercel`, separar el proyecto público del admin y
  definir variables de producción. GitHub Pages no ejecuta el admin.

- [ ] **Separar Cloudinary de producción**
  Ampliar la validación de `CLOUDINARY_FOLDER_PREFIX` para `prod/cer-molina-segura`, decidir cuenta y
  revisar límites. Nunca reutilizar `dev/` en producción.

- [ ] **Integrar correo transaccional**
  Enviar invitaciones y restablecimientos con plantilla en español y caducidad controlada, dejando
  el copiado manual como respaldo.

- [ ] **Endurecer login y sesión en producción**
  HTTPS obligatorio, cookies `Secure` y `__Host-`, rate limit persistente, protección contra fuerza
  bruta, registro de intentos y restricción de la Web API Key.

- [ ] **Añadir cabeceras de seguridad y CSP**
  Content-Security-Policy compatible con Cloudinary, HSTS, `X-Content-Type-Options` y política de
  referrer. Revisar el impacto en el editor y en las imágenes.

- [ ] **Validar las URLs de Cloudinary en el servidor**
  Restringir `imageRef.url` a `https://res.cloudinary.com/<cloud>/` para que un documento manipulado
  no pueda apuntar a un origen externo.

- [ ] **Añadir observabilidad y gestión de errores**
  Errores de acciones y del servidor con contexto, sin datos personales. Alertas de fallos de login,
  subidas rechazadas y errores de Firestore.

- [ ] **Definir y probar backups de producción**
  Frecuencia, retención y destino. Probar una restauración completa en staging antes de confiar en
  el proceso.

- [ ] **Ampliar tests con integración y E2E**
  Los 34 tests actuales son puros. Faltan acciones con Firestore, sesión y subida, más un E2E mínimo
  de login y CRUD.

- [ ] **Revisar accesibilidad con lector de pantalla**
  El contraste y el foco están medidos, pero no se ha probado con NVDA o VoiceOver ni con usuarios.
  Falta una pasada por las pantallas principales.

## 1.0.0 · Primera versión estable

- [ ] **Cerrar dominio, correo y textos legales**
  Dominio propio, correo de la asociación, aviso legal, privacidad y cookies. El pie enlaza a
  `/privacidad`, que todavía no existe.

- [ ] **Revisar contenido y fotos con CER**
  Confirmar nombres, edades, estados y fotos de las 118 fichas, los diez roles y los siete documentos
  antes de considerar la web como fuente oficial.
