# Verificación del prototipo de admin

Fecha: 2026-11-29. Ámbito: `prototypes/admin/` en local. No se ha tocado `src/`, `public/`
ni el prototipo público.

## Cómo se ha probado

- Servidor: `python3 -m http.server 4400 --directory prototypes`.
- Navegador: `agent-browser` con sesión aislada.
- Viewports: 390 × 844, 768 × 1024 y 1440 × 1000.
- Capturas: `captures/` a 390 y 1440, con `&shot=1`.
- Datos: 14 gatos en adopción, muestra de 10 adoptados de 103, 1 en memoria, 4 noticias,
  10 roles de equipo, 7 recursos y 2 cuentas de usuario de ejemplo.

## Resultado por bloque

| Bloque | Resultado | Evidencia |
| --- | --- | --- |
| Carga de las 12 pantallas | PASS | `dashboard`, `gatos`, `gato`, `noticias`, `noticia`, `equipo`, `miembro`, `recursos`, `recurso`, `usuarios`, `estados` y `login` renderizan sin error de consola |
| Un solo `h1` visible | PASS | Comprobado en las 12 pantallas; el foco cae en el `h1` al navegar |
| Sin scroll horizontal | PASS | 0 px de diferencia entre `scrollWidth` y `clientWidth` a 390, 768 y 1440 |
| Duplicados de `id` | PASS | 0 duplicados en las 12 pantallas |
| Controles sin nombre accesible | PASS | 0 botones o enlaces visibles sin texto, `aria-label` o `title` |
| Imágenes sin `alt` | PASS | 0 imágenes sin atributo `alt` |
| Campos sin etiqueta | PASS | 0 campos visibles sin `label`, `aria-label` o `label for` |
| Contraste AA | PASS | `ink` 10.83:1, `muted` 6.63:1, `deep` 14.97:1, blanco sobre granate 10.95:1, salvia 5.96:1, arcilla 6.46:1, sidebar 16.01:1 |
| Foco visible | PASS | Anillo de 3 px en controles; el `h1` y `main` receptores de foco programático no muestran un anillo que parezca un input |
| Acciones de tabla | PASS | En escritorio van en una línea alineada a la derecha; en móvil son tres botones iguales en fila. Revisado en gatos, noticias, equipo y recursos |
| Teclado | PASS | Tab recorre enlaces y botones; Escape cierra el drawer y los diálogos nativos |
| `prefers-reduced-motion` | PASS | Regla global que reduce animaciones y transiciones |
| Imágenes con dimensiones | PASS | Miniaturas, login, bienvenida y previews llevan `width` y `height` |
| Sin scripts de terceros | PASS | Solo `app.js` local con `defer` |
| `shot=1` | PASS | Oculta la barra de prototipo y deja el layout sin ella |

## Click-through

| Acción | Resultado |
| --- | --- |
| Login con campos vacíos | Muestra error y marca los campos |
| Login con correo y contraseña | Entra en el dashboard y muestra toast |
| Mostrar y ocultar contraseña | Cambia el tipo del input y el texto del botón |
| Gatos: filtro Adoptados | 10 filas de muestra |
| Gatos: buscar Lila dentro de Adoptados | 0 filas y estado vacío visible |
| Gatos: limpiar filtros | Vuelve a 25 filas de muestra |
| Gatos: filtro por sexo | Filtra la muestra |
| Gato: editar Blas | Carga nombre, slug, foto, estado y preview |
| Gato: cambiar nombre | Actualiza la preview en vivo |
| Gato: guardar | Vuelve a la lista y muestra la ficha actualizada |
| Gato: archivar | Abre confirmación, elimina la fila y muestra toast |
| Gato: subir foto | Previsualiza el archivo local y rellena el alt |
| Gatos: filtro sin resultados | Estado vacío con acción para limpiar |
| Noticias: filtro Borradores | 1 noticia de muestra |
| Noticia: editar | Carga título, markdown, portada y fecha |
| Noticia: pestaña Vista previa | Renderiza párrafos y listas del markdown |
| Noticia: insertar negrita | Añade `**texto**` en el textarea |
| Noticia: guardar | Vuelve a la lista y muestra el título actualizado |
| Noticia: publicar sin portada | Error de validación junto al formulario |
| Equipo: filtro Pendientes | 10 roles |
| Equipo: buscar Adopciones | 1 rol |
| Equipo: editar y guardar | Vuelve a la lista y muestra el nombre de prueba |
| Equipo: preview | Muestra tarjeta B con estado pendiente o publicado |
| Recursos: pestaña Voluntariado | 3 documentos |
| Recursos: buscar Seguridad | 1 documento |
| Recurso: guardar con URL | La fila pasa a enlace activo |
| Usuarios: invitar | Añade una cuenta con estado Pendiente y cierra el diálogo |
| Usuarios: cambiar rol | Actualiza el rol y muestra toast |
| Usuarios: proteger último admin | Rechaza degradar o desactivar la única cuenta de administración |
| Usuarios: desactivar y activar | Cambia el estado y muestra toast |
| Usuarios: revocar sesiones | Muestra confirmación simulada |
| Usuarios como editora | Oculta tabla e invitación y muestra la tarjeta de permisos |
| Editor: EasyMDE | El editor sustituye al textarea, conserva el valor y usa la barra B |
| Editor: deshacer y rehacer | Los botones y Ctrl+Z / Ctrl+Shift+Z recuperan y reaplican el texto |
| Editor: guía rápida | El desplegable muestra atajos y sintaxis básica |
| Editor: sin red | EasyMDE y sus estilos se cargan desde `vendor/easymde/`, sin CDN ni Font Awesome |
| Acción de tabla en hover | Sin subrayado; solo fondo suave |
| Editor como admin | Restaura controles y publica |
| Drawer móvil | Abre, actualiza `aria-expanded`, navega y cierra |
| Escape en drawer | Cierra y devuelve el foco al botón de menú |
| Estados: toast | Muestra confirmación y error |
| Estados: confirmación | Abre diálogo y ejecuta la acción simulada |
| Estados: carga | Muestra y oculta el esqueleto |
| Estados: error y reintento | Muestra el banner y lo oculta al reintentar |
| Estados: 403 | Muestra la tarjeta de permisos |
| Estados: sesión caducada | Abre el diálogo y vuelve al login |
| Enlace Ver prototipo web | Apunta al prototipo público B con destino real |
| Enlaces internos | Cambian de pantalla sin recargar y conservan el rol |

## Móvil

- La tabla de gatos se convierte en tarjetas con etiquetas `Estado`, `Sexo`, `Edad` y
  `Acciones`.
- El sidebar pasa a drawer con backdrop, `aria-expanded`, cierre con Escape y foco de
  retorno.
- El editor pasa a una columna. La barra de guardado se queda encima de la barra de
  prototipo y no se solapan.
- El login reduce la foto a una cabecera de 210 px, mantiene el `h1` visible y oculta la
  marca duplicada del formulario.
- Los botones de página se apilan a ancho completo en 390.

## Límites de la verificación

- No se ha probado con lector de pantalla real ni con usuarios.
- No se ha probado en Safari ni Firefox; las capturas y medidas son de Chromium.
- Los estados de carga y error se demuestran en `?screen=estados`, no en una llamada real.
- La autenticación, Firestore y Cloudinary no existen todavía.
- Las capturas se cortan al viewport; las páginas largas se han medido por DOM, no por
  captura completa.
- Revisión visual delegada al modelo visor: PASS tras corregir foco del `h1`, barra de
  guardado, densidad de tabla, breadcrumbs duplicados, badge de Usuarios y login móvil.
  Quedan dos detalles cosméticos aceptados: el grano de la foto del login móvil y el
  roce de la etiqueta CARÁCTER bajo la barra sticky al hacer scroll.
