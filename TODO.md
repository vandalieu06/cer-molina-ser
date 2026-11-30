# TODO de CER Molina Segura

Estado a 30 de noviembre de 2026. Rama `feat/backoffice-0.2.0`.
Este archivo recoge lo que falta por verificar de la entrega actual y el trabajo previsto para
0.3.0. No sustituye a `docs/` ni a `specs/`; es la lista viva de pendientes.

## 0.2.0 · Verificación pendiente de la entrega local

### Revisar los filtros corregidos en gatos, noticias, equipo y recursos

El buscador tenía un ancho desproporcionado y las acciones se veían desalineadas. Ahora el campo
tiene un máximo de 520 px, las acciones van a la derecha alineadas con el campo y en móvil ocupan
una fila completa. Falta comprobar a 1440, 768 y 390 que no hay saltos raros, que «Limpiar» queda
a la misma altura que «Filtrar» y que el selector de sexo sigue encajando en gatos y noticias.

### Revisar el espaciado de los mensajes en el resto de pantallas

La barra de guardado concatenaba «Editando noticia» con el texto siguiente. Se ha corregido en los
cuatro editores con un espacio explícito. Falta repasar avisos, errores de formulario, notas de
login, tarjetas vacías y mensajes de rol para asegurar que ningún `<strong>` queda pegado al texto
que le sigue.

### Probar el panel con la cuenta editora

Se ha creado `editora@example.com` con rol editora y el documento `users/{uid}` activo. La
contraseña se asigna desde Firebase Console > Authentication. Falta entrar con esa cuenta y
comprobar: no ve Usuarios, no puede publicar, no puede archivar, puede guardar cambios de
contenido y recibe 403 si intenta abrir `/admin/usuarios` a mano.

### Validar las carpetas reales de Cloudinary en el panel

Los 119 assets están migrados a `dev/cer-molina-segura/cats` y `posts`, con `asset_folder` correcto.
Falta abrir el Media Library y confirmar que se ven dentro de las carpetas, y subir una foto nueva
desde el editor para ver que cae en `cats`, `posts` o `team` y no en la raíz.

### Fusionar la rama y cerrar la entrega

La rama `feat/backoffice-0.2.0` está probada pero no fusionada. Falta el merge directo a `develop`
(sin PR, como el prototipo), cambiar la contraseña del administrador, borrar
`.secrets/first-admin.password` y confirmar que GitHub Pages y Docker siguen publicando solo `dist/`.

## 0.2.0 · Deudas conocidas que no bloquean la entrega

### El equipo público sigue mostrando tres nombres inventados

`src/components/sobre-nosotros/Equipo.astro` mantiene María López, Juan Pérez y Ana Belén. Es una
deuda heredada de 0.1.0. No se toca en 0.2.0 porque la web pública no cambia. La sustitución por
los roles reales y las personas que CER confirme es 0.3.0.

### Las invitaciones no envían correo

El enlace de restablecimiento se muestra una vez en pantalla y se copia a mano. No hay proveedor de
correo transaccional. Para un volumen pequeño es suficiente; si crece, habrá que integrar uno.

### Los listados leen colecciones completas en memoria

Gatos, noticias, equipo y recursos se cargan enteros y se filtran en el servidor. Con 118 fichas va
sobrado. Si el contenido crece a miles de documentos, habrá que paginar y filtrar en Firestore, con
los índices correspondientes.

### El límite de intentos del login vive en memoria

El rate limit de `/api/auth/login` es un `Map` del proceso. Se reinicia con el servidor y no se
comparte entre instancias. En local es suficiente; para producción hace falta un almacén externo o
un servicio de protección.

### Archivar no borra los assets de Cloudinary

Archivar una ficha o una noticia conserva la imagen. Es intencionado para no perder material, pero
no hay una limpieza automática de huérfanos. Hoy se hace a mano cuando toca.

### Las cuatro noticias comparten la misma portada

El blog real usa la misma imagen de muestra en las cuatro entradas. El seed la sube una sola vez y
la comparte. Cuando CER facilite portadas propias, hay que reemplazarlas desde el editor.

### Los recursos sembrados no tienen URL real

Los siete documentos están pendientes y desactivados a propósito. Hay que recibir los enlaces de
CER, activarlos y comprobar que abren.

### El slug duplicado de Noa se resolvió como noa-adoptada

Hay dos gatos llamados Noa, uno en adopción y otro adoptado. El segundo usa el slug
`noa-adoptada` para que la URL futura sea única. Conviene confirmar con CER que el nombre visible
de ambos es correcto.

### El build local del admin inyecta .env en dist-server

Para probar el admin con `pnpm preview` hay que compilar con `.env` presente. En CI se compila sin
credenciales porque solo se valida la web pública. En 0.3.0, con Vercel, las variables irán por
runtime y esto dejará de aplicar.

## 0.3.0 · Rediseño y web pública

### Rediseñar la web pública con la dirección B · Casa de acogida

Aplicar el lenguaje visual aprobado en los prototipos a todas las páginas públicas: portada,
adopciones, colonias, voluntariado, socios, donaciones, recursos, noticias, contacto y 404. Hoy la
web sigue con el diseño anterior. Hay que mantener el contenido y no romper el subpath
`/cer-molina-ser`.

### Crear la ficha pública de gato

Ruta `/adopciones/gatos/[slug]` alimentada por Firestore, con foto principal 4:5, galería, estado,
sexo, edad, carácter y aviso de caso especial. Debe generar metadatos sociales y respetar el slug
estable. Hoy solo existe la vista previa dentro del admin.

### Conectar la galería, el blog, el equipo y los recursos a Firestore

Sustituir la lectura de `src/assets/fichas_gatos` y `src/content/blog` por datos de Firestore en el
build estático. Los recursos y el equipo pasan a leerse de sus colecciones. Hay que definir qué se
publica, cómo se ordena y qué pasa con el contenido archivado.

### Sustituir los tres nombres inventados del equipo

Reemplazar el array de `Equipo.astro` por los diez roles reales y las personas que CER confirme, con
foto y bio. Si falta algún dato, la tarjeta debe mostrar «Pendiente de CER» como en el admin.

### Implementar caché con tags y revalidación

Definir la estrategia de caché del sitio público y invalidar al publicar o archivar contenido. Hoy
no hay caché gestionada ni Deploy Hooks. Hay que decidir si se usa revalidación por tags, ISR o un
rebuild programado.

### Resolver slugs, redirecciones y compatibilidad de URLs

Fijar la política de slugs para gatos, noticias y equipo. Definir redirecciones desde las URLs
antiguas del blog y de la galería, y comprobar que ningún enlace existente se rompe.

### Completar SEO, sitemap y Open Graph

Canonical, títulos y descripciones por página, Open Graph con portada, sitemap y robots. Revisar que
el subpath de GitHub Pages no duplique URLs.

### Revisar rendimiento y presupuesto de imágenes

Medir LCP y peso de las páginas públicas con las fotos de Cloudinary, definir anchos y formatos,
y comprobar el consumo de créditos del plan free.

## 0.3.0 · Backoffice y operación

### Elegir el hosting definitivo del admin

Decidir Vercel u otra alternativa para el backoffice con `@astrojs/vercel`, separar el proyecto
público del admin y definir variables de entorno de producción. GitHub Pages no puede ejecutar el
admin; hoy solo funciona en local.

### Separar Cloudinary de producción

Ampliar la validación de `CLOUDINARY_FOLDER_PREFIX` para admitir `prod/cer-molina-segura`, decidir
si se usa la misma cuenta o una distinta y revisar límites y transformaciones. Nunca reutilizar la
raíz `dev/` en producción.

### Integrar correo transaccional para invitaciones

Sustituir el enlace copiado a mano por un envío automático, con plantilla en español y caducidad
controlada. Mantener la posibilidad de copiar el enlace como respaldo.

### Paginar y optimizar las consultas de Firestore

Introducir paginación real, filtros en servidor e índices para los listados. Revisar contadores y
evitar lecturas completas de colecciones.

### Endurecer el login en producción

Rate limit persistente, protección contra fuerza bruta, registro de intentos y alertas. Revisar la
restricción de la Web API Key y el dominio de las cookies.

### Añadir observabilidad y gestión de errores

Errores del servidor y de las acciones con contexto, sin filtrar datos personales. Alertas de fallos
de login, subidas rechazadas y errores de Firestore.

### Probar backups y restauración de producción

Definir frecuencia, retención y destino de las copias. Probar una restauración completa en un
proyecto de staging antes de confiar en el proceso.

### Ampliar tests y añadir integración o E2E

Los 34 tests actuales son puros. Faltan pruebas de las acciones con Firestore, de la sesión y del
flujo de subida, además de un E2E mínimo de login y CRUD.

### Revisar accesibilidad con lector de pantalla

El contraste y el foco están medidos, pero no se ha probado con lector de pantalla real ni con
usuarios. Falta una pasada con NVDA o VoiceOver en las pantallas principales.

## Futuro 1.0.0 · Primera versión estable

### Cerrar dominio, correo y textos legales

Dominio propio, correo de la asociación, aviso legal, privacidad y cookies. Hoy el pie enlaza a
`/privacidad`, que no existe como página.

### Revisar contenido y fotos con CER

Confirmar nombres, edades, estados y fotos de las 118 fichas, los diez roles y los siete documentos
antes de considerar la web como fuente oficial.
