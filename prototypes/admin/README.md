# Panel de gestión · prototipo local

Prototipo del backoffice de **CER Molina Segura**, construido con el lenguaje visual de la
dirección **B · Casa de acogida**. No hay backend, no hay Firestore y no hay despliegue:
todo se ejecuta en local y los cambios viven en memoria.

## Abrir

```bash
# desde la raíz del repo
python3 -m http.server 4400 --directory prototypes
# http://localhost:4400/admin/
```

El acceso directo a una pantalla:

```text
/admin/?screen=login
/admin/?screen=dashboard
/admin/?screen=gatos
/admin/?screen=gato&mode=new
/admin/?screen=gato&id=blas
/admin/?screen=noticias
/admin/?screen=noticia&mode=new
/admin/?screen=equipo
/admin/?screen=miembro&mode=new
/admin/?screen=recursos
/admin/?screen=recurso&mode=new
/admin/?screen=usuarios
/admin/?screen=estados
```

Parámetros:

```text
&role=editor   vista de editora, sin publicar ni archivar
&shot=1        oculta la barra de prototipo para capturas
&state=...     reservado para estados; hoy se prueban en ?screen=estados
```

La barra inferior permite cambiar de pantalla, cambiar de rol y ocultarse para capturas.
Las flechas izquierda y derecha también cambian de pantalla cuando el foco no está en un campo.

## Qué se puede probar

- **Login** con validación, mostrar y ocultar contraseña, estado de carga y entrada simulada.
- **Dashboard** con contadores reales del repositorio, pendientes y atajos.
- **Gatos**: filtros por estado, búsqueda, sexo, estado vacío, edición, creación, archivo y vista previa B.
- **Noticias**: filtros, búsqueda, borrador, editor markdown con vista previa y portada.
- **Equipo**: los diez roles del prototipo B, filtros por nombre/pendiente, edición y vista previa.
- **Recursos**: secciones Recursos y Voluntariado, enlaces externos, icono, orden y activo.
- **Usuarios**: dos cuentas de ejemplo, invitación, cambio de rol, desactivación, revocación de sesiones
  y protección del último administrador. La editora ve una pantalla de permisos, no la tabla.
- **Permisos**: cambia a editora desde la barra inferior. Desaparecen archivar, usuarios y publicación.
- **Estados**: toasts, confirmación, carga, error, 403, sesión caducada y permisos.
- **Móvil**: drawer, tablas convertidas en tarjetas, formularios de una columna y barra de guardado.

## Datos

No hay contenido inventado. Los datos salen de:

- `../data/cats.json`: 14 gatos en adopción, con sexo, edad, carácter y casos especiales.
- `../web/assets/casa-photo`: muestra de 10 gatos adoptados de los 103 reales.
- `../../src/assets/fichas_gatos/fallecidos_desaparecidos`: Ernes, en memoria.
- `../../src/content/blog`: las cuatro entradas reales. La entrada de normativas se muestra
  como borrador para probar ese estado; en la web actual está publicada.
- Usuarios: dos cuentas de ejemplo (`admin@ejemplo.com` y `editora@ejemplo.com`) marcadas como
  tales. No representan personas reales. Las invitaciones que se crean en el prototipo son
  simuladas y viven en memoria.
- `../web/index.html`: los diez roles de trabajo del equipo B. No se han importado los tres
  nombres inventados de la web actual.
- `src/components/recursos/ListaRecursos.astro` y `voluntariado/Descargas.astro`: los siete
  recursos y documentos. Todos los enlaces están vacíos y se muestran como pendientes.

La tabla de gatos carga 25 fichas de muestra de 118 reales. Los contadores del dashboard sí
usan los totales reales. En producción, la tabla se pagina y se alimenta de Firestore.

## Dirección visual

**Design Read:** panel interno para una protectora pequeña, con el lenguaje de B · Casa de
acogida, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

Decisiones y motivo:

- **Sidebar granate**: única banda oscura de la pantalla, da orientación y mantiene el ancla
  de marca de B sin convertir el panel en un dark mode.
- **Contenido crema y tarjetas de papel**: continuidad con la web pública y descanso para
  sesiones largas de edición.
- **Montserrat 800 en títulos**: la tipografía del cliente; los títulos bajan de escala
  respecto a la web para que la herramienta sea densa.
- **Dorado solo en el activo, estados y acentos**: un acento escaso; nunca texto dorado sobre
  crema.
- **Verde salvia y arcilla para estados**: color funcional, siempre acompañado de texto, para
  escanear adopciones, borradores y pendientes.
- **Tablas en escritorio y tarjetas en móvil**: la tabla es la forma natural de comparar
  muchas fichas; en móvil se convierte en tarjetas con etiquetas.
- **Una foto en login y bienvenida**: B es foto primero; el resto del panel es herramienta.
- **Radios 24 en tarjetas, 14 en campos y píldora en botones**: sistema de B aplicado con
  jerarquía, sin convertir todo en una píldora.
- **Editor EasyMDE**: el editor de noticias usa EasyMDE 2.21.0 vendorizado, con barra propia
  de B, deshacer y rehacer, vista previa y guía rápida para personal no técnico. No usa
  Font Awesome ni CDN. En el admin real se instalará el paquete npm y se conectará la subida
  de imágenes a Cloudinary.
- **Movimiento 1**: transiciones de 160 a 220 ms y ningún reveal decorativo.
- **Tema fijo claro**: B es una identidad de luz cálida; el sidebar oscuro es un ancla, no un
  tema alternativo.

## Accesibilidad y responsive

- Un solo `h1` visible por pantalla y foco en el título al navegar.
- Skip link, landmarks, `aria-current`, `aria-pressed`, `aria-live` en resultados y toasts.
- Formularios con labels visibles, errores junto al campo y texto alternativo en imágenes.
- Objetivos táctiles de 44 px, foco visible y cierre de diálogos con Escape.
- Sin scroll horizontal a 390, 768 y 1440.
- `prefers-reduced-motion` desactiva transiciones.

## Límites

- No hay autenticación real. Cualquier correo y contraseña abren la demo.
- No hay persistencia: recargar vuelve a los datos iniciales.
- Las imágenes se previsualizan con `URL.createObjectURL`; no se suben a ningún sitio.
- EasyMDE está vendorizado en `vendor/easymde/` para que el prototipo funcione sin red.
  La copia de producción se hará con `pnpm add easymde`, no con este directorio.
- EasyMDE no es WYSIWYG: mantiene el markdown y añade barra, vista previa y undo. Si CER
  necesita formato oculto, la alternativa ligera sería Quill 2, con cambio de modelo de
  contenido y sanitización.
- Los enlaces de recursos son de ejemplo y no se abren desde el prototipo.
- La web pública no se toca. La conexión con Firestore, Cloudinary y Vercel llega en la fase
  de implementación, con sus specs aprobadas.
- Este prototipo es desechable. No se copia su CSS a producción: los tokens y componentes se
  reconstruyen en Astro y Tailwind.
