# Verificación del prototipo

Fecha: 2026-11-11 · Navegador: Chromium headless vía `agent-browser` 0.36.0.
Servidor: `python3 -m http.server 4400 --directory prototypes`.
Sitio actual de referencia: `pnpm dev` en `http://localhost:4322/cer-molina-ser`.

`design_lint.py` de la skill pide Playwright para su comprobación y no está instalado en este
entorno; se sustituyó por las capturas y las comprobaciones de `agent-browser`, tal como
permite la skill. No se instaló nada.

## 1 · Scroll horizontal y h1

Se abrieron las **18 vistas** (A/B/C × portada/listado/ficha/cómo adoptar/sobre
nosotros/donaciones) a **390, 768 y 1440 px** con `./verify.sh`. En las **54 vistas**:

```
Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth === 0
document.querySelectorAll('h1') visibles === 1
```

Resultado: **54/54 con 0 scroll horizontal y 1 h1 visible**.

La ficha se abrió con `?screen=ficha&c=lila` (caso especial) y también con el resto de slugs.

## 2 · Menú móvil

En A, B y C, a 390 px:

- el botón abre el menú (`aria-expanded="true"`, `aria-hidden="false"`);
- `Escape` lo cierra y devuelve el foco al botón (`aria-expanded="false"`);
- el submenú de Adopciones abre y muestra sus dos enlaces;
- al cambiar de pantalla el menú se cierra;
- A y B ponen `inert` al menú cerrado; C lo oculta con `visibility:hidden` y también devuelve
  el foco al botón.

Resultado: **A/B/C correctos**.

## 3 · Filtros del listado

En A, B y C, desde 14 gatos:

| Acción | A | B | C |
| --- | --- | --- | --- |
| Inicio | 14 | 14 | 14 |
| Hembras | 7 | 7 | 7 |
| Hembras + Gatitos | 2 | 2 | 2 |
| Buscar `zzz` | 0 + estado vacío | 0 + estado vacío | 0 + estado vacío |
| Quitar filtros | 14 | 14 | 14 |

A y B sincronizan `sex`, `age` y `q` en la URL; C usa radios con el mismo resultado. El
buscador de B y C ignora acentos. Los chips/radios quedan activos al cargar un deep link.

## 4 · Ficha por `?c=slug`

Se recorrieron los **14 slugs** en las tres direcciones (42 fichas). En todas, el nombre
visible coincide con el gato del JSON:

```
blas, carlitos, lila, lorna, noa, principe, romeo, rosita,
salem, saly, tarzan, teo, wanda, zoe
```

Un slug inválido (`?c=no-existe`) muestra a **Blas** y un aviso visible en las tres:
«Ese aviso no está en el tablón», «No encontramos esa ficha» y «Ese gato no está en el
directorio», respectivamente. Los casos especiales de Lila, Noa y Tarzán aparecen solo
cuando corresponde. Los enlaces de solicitud apuntan al Google Form real de CER.

## 4b · Contenido nuevo: Sobre nosotros y Donaciones

- Nav desktop, menú móvil y pie: «Sobre nosotros» y «Donaciones» ya navegan a
  `?screen=nosotros` y `?screen=donaciones`; las otras seis secciones no prototipadas
  siguen desactivadas.
- **Sobre nosotros**: historia desde 2015, tres valores, método CER (C/E/R), qué hace
  CER con las cifras reales (14/10/7/7/2), equipo sin nombres ni fotos falsas con
  «Pendiente de CER», transparencia y CTA a adoptar/donaciones/email.
- **Donaciones**: en qué se usa, IBAN real `ES27 0049 4677 2128 1617 3399` con
  beneficiario, Teaming real, material, apadrinamiento, empresas, transparencia,
  calendario pendiente sin eventos inventados y FAQ honesta.
- Marcados como pendientes: equipo, puntos de recogida, calendario, memoria/cuentas,
  desgravación y aviso legal.
- No se usan los nombres falsos del sitio actual (María López, Juan Pérez, Ana Belén),
  ni los eventos inventados (Mercadillo 15 Ene, Charla 22 Ene), ni los puntos
  «Clínica Veterinaria X, Tienda Y».

## 5 · Barra de prototipo

- Dos grupos: dirección (A/B/C) y **selector de pantalla** (`<select>` con las 6).
- En las tres, al cambiar de pantalla los enlaces de dirección conservan `?screen=` (y `c=`
  en la ficha): A/B/C → `?screen=listado`, etc.
- El selector cambia de pantalla sin recargar y mantiene el valor sincronizado cuando se
  navega con `←/→`, con la nav o con el pie.
- `←/→` cambia de pantalla con wrap; `1/2/3` cambia de dirección conservando la pantalla.
- No intercepta teclas cuando el foco está en un input o en el propio selector.
- `&shot=1` oculta la barra en las tres (`display:none`).
- La barra mide **una sola línea** (~58 px) y queda a **10–12 px** del borde inferior.
  El badge de Netlify se oculta desde el dashboard, así que no se reserva hueco para él.
- En móvil sigue en una línea: A muestra A/B/C y el selector; B y C abrevian las
  direcciones. No hay scroll horizontal.

## 6 · Movimiento y reduced-motion

- Reveals con `IntersectionObserver`, stagger, contadores reales, marquesina/cinta, hover y
  transición de pantalla.
- Con `prefers-reduced-motion: reduce`, las tres direcciones dejan el contenido visible y
  desactivan transiciones/animaciones (`opacity:1`, `transition-duration` ≈ 0, `animation:none`).
- Solo se animan `transform` y `opacity`; no hay parallax ni bucles decorativos.

## 7 · Imágenes y recursos

Se recorrieron las 18 vistas con las imágenes en `eager` y la página scrolleada:

| Dirección | Imágenes por pantalla | Rotas | Pendientes |
| --- | --- | --- | --- |
| A | 32–46 | 0 | 0 |
| B | 47–51 | 0 | 0 |
| C | 34–48 | 0 | 0 |

Además, se auditó cada `<img>` visible: **ninguna** se pinta con una proporción distinta a
la nativa ni con `object-fit: fill`. Todas las fotos de contenido usan `object-fit: cover`
(los logos, `contain`) dentro de cajas con `aspect-ratio`; la regla global
`img:not(.brand-logo):not(.footer-logo){object-fit:cover}` evita que una caja con altura fija
vuelva a estirar una foto.

Los recortes `cats-photo`/`casa-photo` se generaron desde los carteles originales
(`cats`/`casa`), centrados en el gato (42 % × 48 % del cartel) y ajustados a 520/480 px:
así desaparecen el texto del cartel y casi todas las flechas decorativas, y el gato se ve
completo en las tarjetas.

Los 18 deep links y los archivos `index.html`, `thumbs.html`, `directions.md`, `README.md`,
`direction-approved.md` y `verification.md` devuelven **200**. Sin errores de consola.

## 8 · Contraste y accesibilidad

Cada implementación auditó con **axe-core** las seis pantallas a 390, 768 y 1440:
**0 violaciones WCAG 2.0/2.1 A y AA**. La auditoría manual de contraste compuesto no encontró
fallos; el dorado `#d4af37` no se usa como texto sobre crema/blanco, solo como superficie con
texto granate. Etiquetas ≥12 px, cuerpo 16–17 px y objetivos ≥44 px (salvo enlaces de correo
incrustados en párrafos, excepción de enlace en línea).

## 9 · Capturas

`captures/dir-a|b|c/` contiene las 6 pantallas a 390 × 844 y 1440 × 900 (36 capturas) más la
portada completa a 390 y 1440 (6 capturas). Todas se generaron con `&shot=1`, sin barra de
prototipo, sin marcos de dispositivo y con las imágenes ya decodificadas.

Las referencias visuales siguen en `captures/refs/` (Dogs Trust, Woodgreen, Apartamento y
capturas del sitio actual).

## 10 · Cómo reproducir

```bash
# desde la raíz del repo
python3 -m http.server 4400 --directory prototypes
cd prototypes/web
./verify.sh     # scroll horizontal y h1 visible en las 15 pantallas × 3 anchos
./shoot.sh      # capturas de las 15 pantallas × 2 anchos
```

## 11 · Lote 1 (2026-11-26): colonias felinas y voluntariado en B

Dirección B elegida el 2026-11-26 («Ha ganado la B», ver `direction-approved.md`).
Primer lote de la cobertura total: dos pantallas nuevas solo en `dir-b`; A y C quedan
congeladas con sus seis pantallas como histórico.

Contenido minado del sitio real (`src/pages/colonias-felinas.astro`,
`src/pages/voluntariado.astro` y sus componentes): copy verbatim donde existe y nada
inventado. El CTA de voluntariado es el `mailto:` real (el sitio ya no usa Google Form).
Los tres documentos de descarga van marcados «Pendiente de CER» porque en el sitio real
apuntan a `#`. El «modelo de registro» también queda pendiente: en el sitio enlaza
`/recursos` (pantalla del lote 2) y de momento se pide por correo. Fotos: se copia
`colonia-felina.webp` (la de la página real de colonias) a `assets/web/` para el héroe
de colonias; `colonias.webp` (gatos comiendo) pasa al héroe de voluntariado y el cierre
de donaciones usa `casa-photo/anko.webp` para no repetir foto en dos pantallas.

### Verificación del lote

- `./verify.sh`: **60/60 vistas** (A y C × 6, B × 8) a 390/768/1440 con 0 scroll
  horizontal y 1 h1 visible, incluidas `?screen=colonias` y `?screen=voluntariado`.
- Consola sin errores en las dos pantallas; el `<img>` del héroe carga con
  `fetchpriority="high"` y sin `loading="lazy"`.
- axe-core (embebido en `agent-browser a11y --selector "[data-screen=…]"`): **0
  violaciones** A/AA en las dos pantallas a 390 y 1440. Dos «incomplete» en colonias
  pasan la revisión manual: la flecha de `.link-more` hereda granate sobre crema
  (≈ 10:1) y `.final-help-note` con rgba(74,4,4,.66) sobre dorado claro queda en
  ≈ 5.1:1, el mismo estilo base que ya pasó la ronda de las 18 vistas.
- Teclado: `←/→` recorren donaciones → colonias → voluntariado → portada (wrap); tras
  cambiar de pantalla el foco cae en el `h1` (`#colonias-title`).
- Menú móvil a 390: abre, navega a colonias, se cierra al navegar y `Escape` lo cierra.
- Barra de prototipo: el selector incluye las dos pantallas; los enlaces de dirección
  conservan `?screen=` al saltar a A/C, donde una pantalla inexistente cae en portada
  (verificado en A y C con `?screen=colonias`).
- Barra de adopción móvil: «Informar» en colonias y «Escríbenos» en voluntariado, ambas
  al `mailto:` real de CER.
- Ancla interna `#registro`: el CTA del héroe desplaza hasta la sección (scrollY ≈ 1703).
- Capturas: `colonias-{390,1440}{,-full}.png` y `voluntariado-{390,1440}{,-full}.png`
  en `captures/dir-b/`; las `-full` son de página completa para la revisión del dueño.
- `design_lint.py` sigue sin Playwright en este entorno: sustituido por capturas y
  comprobaciones de agent-browser, como en la ronda anterior.

### Corrección tras revisión del dueño (2026-11-26, misma rama)

La pantalla «Cómo adoptar» tenía `.form-cta{padding:0 0 64px}`: la tarjeta oscura del
formulario empalmaba con la banda oscura «Ya en casa» (hueco medido de **0 px** a 390 y
1440; las esquinas redondeadas desaparecían contra el granate). Corregido a
`padding:64px 0` y `88px 0` desde 900 px, simétrico como el resto de bandas de cierre.
Verificado: hueco de 64/64/88 px a 390/768/1440, 0 scroll horizontal, 1 h1, CSS
`?v=20261126-2`. Capturas de `adoptar` regeneradas.

Segunda pasada (opción B del dueño y auditoría visual con GLM-5.3-Flash sobre su
captura del portapapeles):

- La tarjeta del formulario pasa a retícula con **foto real de Lila** (caso especial:
  enlaza a su ficha con `data-cat="lila"`), igual que el cierre de donaciones; el
  círculo decorativo desaparece porque la foto ocupa el vacío que rellenaba.
  Verificado: apilada en móvil (foto arriba, texto debajo) y a 1440 foto 509 px /
  cuerpo 675 px; el clic lleva a la ficha de Lila con su formulario real; axe sobre la
  pantalla: 0 violaciones, 3 «incomplete» revisados a mano (chip dorado y flecha,
  ≈ 7.6:1 sobre dorado).
- Violación latente de la ronda 1 detectada al auditar a fondo: `.adopted-rail`
  (portada y «Cómo adoptar») era desplazable pero no accesible por teclado
  (`scrollable-region-focusable`). Ahora lleva `tabindex="0"`, `role="region"` y
  `aria-label`, y una guarda en `app.js` deja que las flechas desplacen el raíl sin
  cambiar de pantalla (medido: scrollLeft 80 con la pantalla quietas).
- Micro-notas de 10.5 a 11.5 px tras la revisión visual (contraste medido 8:1).
- La captura más reciente de `~/Imágenes/Screenshots` resultó ser de otra aplicación
  («Visitas»); la del portapapeles sí era del prototipo y sus tres hallazgos ya están
  cubiertos por esta misma pasada.
- La instrucción de delegar imágenes a un modelo visor queda en `AGENTS.md`.

Tercera pasada (2026-11-26, misma rama):

- El dueño pide 10 tarjetas de equipo y pasa como avatar de ejemplo una foto de banco
  de imágenes. El visor confirma que es el retrato corporativo de una persona concreta
  (blazer azul, fondo de estudio), no un avatar genérico: se descarta para no fabricar
  equipo, que fue el peor hallazgo de la auditoría del sitio real. La banda pasa a
  **10 tarjetas de áreas reales** (coordinación, alimentación de colonias, capturas y
  traslados, adopciones, casas de acogida, carnets de alimentador, redes sociales,
  eventos y mercadillos, documentación y censos, formación de voluntariado) con avatar
  neutral y nombres/fotos pendientes de CER. Rejilla de 2/3/5 columnas a 390/768/1440,
  0 scroll horizontal, axe 0 violaciones.
- La barra flotante inferior desaparece (la B ya es la elegida): el listado de pantallas
  pasa a un selector píldora en la esquina superior derecha del header, visible en móvil
  y escritorio y oculto con `&shot=1`. Fuera el cambio de dirección (enlaces A/C y
  teclas 1/2/3) y la maquinaria `--proto-h`/`syncProtoHeight`. Verificado: el select y
  `←/→` navegan, la tecla `1` ya no hace nada, consola limpia, `node --check` OK y
  `./verify.sh` sin scroll horizontal. Capturas de dir-b regeneradas con el chrome
  nuevo.
- Corrección del dueño sobre el selector: es utilería de desarrollo y no debe integrarse
  en el flujo del header. Vuelve a ser **chrome flotante** (píldora oscura #260303, como
  la barra antigua): fija en la esquina superior derecha sobre la banda del header desde
  1200 px, y bajo el header (top 84) en móvil y tablet. Verificado a 390/768/1024/1440
  contra menú, marca, filtros y chips dorados: ningún control interactivo cubierto y sin
  scroll horizontal; solo roces de relleno vacío en dos anchos. Oculto con `&shot=1`.

Cuarta pasada (2026-11-26, misma rama):

- Tarjetas del equipo rediseñadas a petición del dueño (el icono de persona «no se veía
  correcto»): cada área pasa a **icono relevante** (cuenco, furgoneta, corazón, casa,
  carnet, redes, calendario, documento y libro, el círculo dorado de «Qué hace CER»)
  más una línea real de descripción del sitio, y fuera las 10 pílderas «Pendiente»
  repetidas: la frase del texto ya lo marca una sola vez. Borde sólido y hover como el
  resto de tarjetas de B. Verificado: 2/3/5 columnas a 390/768/1440, 0 scroll, axe 0
  violaciones.
- El selector baja **abajo al centro** (decisión del dueño con mi conformidad: arriba
  rozaba header y chips). Al sacarlo del header se descubre que el `backdrop-filter`
  del header crea un contenedor de posicionamiento y el `fixed` quedaba pegado arriba:
  se mueve al final del `<body>`, como la barra antigua. Reserva estática de 58 px
  (`--proto-h` por debajo de 900 px) para que la barra de adopción móvil nunca la
  toque: medido con ambas visibles, 6 px de aire. Select, flechas, `&shot=1`, consola
  limpia y 60 vistas verificadas de nuevo.

Quinta y sexta pasadas (2026-11-26, misma rama): tarjetas de equipo como personas

- A petición del dueño, las tarjetas del equipo pasan a formato persona: **hueco de
  foto 1:1 arriba** (fondo suave, silueta como marco), el rol debajo (h3) y la línea
  real de descripción. 10 tarjetas, rejilla 2/3/5 columnas a 390/768/1440, foto
  cuadrada verificada, 0 scroll, axe 0 violaciones.
- Override del dueño (registrado en `direction-approved.md`): la primera tarjeta
  (Coordinación) muestra la foto de archivo que compartió, convertida a webp 520 px
  (11 KB) y **etiquetada «Foto de ejemplo»**; las otras nueve mantienen
  «Pendiente de CER». El texto de la sección lo explica en una línea. Cuando CER
  envíe las fotos reales, cada hueco recibe a su persona con nombre.

Séptima pasada (2026-11-26): la sección del equipo baja de altura

El dueño la ve demasiado alta (confirmado con números: **2018 px a 390 y 1218 px a
1440**) y el visor señala que la intro consumía ~370 px antes de llegar a la
retícula. Compresión: intro en una frase más una línea pequeña con interlineado 1.5;
descripciones fuera de las tarjetas (queda foto 1:1 + rol); rejilla 2/4/5 columnas;
banda en `section-tight`; y en móvil (≤559 px) tarjeta compacta en horizontal con
foto de 56 px y la etiqueta oculta (la intro ya explica el ejemplo). Resultado
medido: **853 px a 390 (−58 %)** y **939 px a 1440 (−23 %)**, 0 scroll horizontal en
los tres anchos (un desborde de 3 px por la palabra «voluntariado» corregido con
`overflow-wrap` y foto de 56 px), axe 0 violaciones, capturas de `nosotros`
regeneradas. CSS `?v=10`.

Octava pasada (2026-11-26): revisión del dueño del trámite de registro (#registro)

El dueño pide corregir la sección y mejorar su naming y su UX; la crítica del visor
GLM-5.3-Flash sobre las capturas de la sección detecta lo mismo. Cambios:

- **Naming**: la pregunta «¿Conoces una colonia sin registrar?» pasa a titular (el
  patrón de «¿Qué son las colonias felinas?»), la etiqueta pasa a categoría
  («Registro municipal») y el párrafo abre con el beneficio real (carnet oficial y
  gestión de los gatos), no con el trámite.
- **Recorrido coherente**: el paso 3 pasa a «Solicitud y autorización» y cuenta la
  secuencia real de hoy (pedir el modelo, completarlo con lo de los pasos 1-2,
  presentarlo); se unifica el objeto como «modelo de registro» (antes alternaba con
  «formulario», que no existe). El botón abre el correo con el asunto ya escrito.
- **Composición en escritorio**: la sección pasa a retícula de dos columnas; los
  pasos viven en la columna izquierda (las líneas ya no sobresalen del texto) y la
  tarjeta del trámite es contrapeso derecho fijo (sticky) junto a los pasos, con el
  CTA, el pendiente y un enlace «¿Dudas? Escríbenos». En móvil se apila.
- **Ancla**: `#registro` con `tabindex="-1"`; tras el salto el foco cae en la sección
  (31 px bajo el header). Barra inferior móvil: «Informar» pasa a «Avisar de una
  colonia».
- Verificado: retícula coincidente en los tres anchos, 0 scroll, 1 h1, axe 0
  violaciones; capturas de `colonias` regeneradas. CSS `?v=11`, JS `?v=4`.

Novena pasada (2026-11-26): modalidades de voluntariado sin números decorativos

El dueño señala que los círculos numerados (01-05) de las modalidades eran ruido
visual: un número no dice qué es cada punto. Cada tarjeta pasa a **icono relevante**
en círculo dorado (cuenco, furgoneta, nodos de redes, calendario, documento), el
patrón de «Qué hace CER», con la descripción completa verbatim del sitio debajo.
Verificado a 390/768/1440: 5 tarjetas, 5 iconos, 0 números restantes, 0 scroll, 1 h1,
axe 0 violaciones y 0 incomplete; capturas de `voluntariado` regeneradas. Pendiente de
decisión del dueño: «En qué se usa» de donaciones sigue con numeración 01-05.

Décima pasada (2026-11-26): tanda de donaciones y equipo en móvil

- **Equipo en móvil**: los roles se cortaban por letras («Coordina ción») por el
  `overflow-wrap:break-word` con columna de texto estrecha. Las tarjetas pasan a
  mini-tarjeta apilada: foto de 56 px centrada arriba, rol centrado debajo, corte solo
  por palabras. Confirmado por el visor en la captura final.
- **don-uses** («En qué se usa»): números 01-05 fuera; **iconos relevantes** (tijeras
  para esterilizaciones, cuenco, píldora, caja de material, megáfono), el lenguaje de
  «Qué hace CER». Resuelve la decisión pendiente de la novena pasada.
- **don-trust**: los dos paneles gemelos semivacíos con tres avisos «pendiente»
  repartidos pasan a **un único panel centrado** («Cada campaña se informa.») con la
  lista Memoria · Cuentas · Calendario y una línea de cierre; la FAQ deja de
  duplicar la memoria y remite a la sección de transparencia. Veredicto del visor:
  correcto y equilibrado en 390 y 1440.
- **Logo del pie**: tenía `mix-blend-mode:multiply` que fundía su chip crema con el
  granate y lo hacía invisible (oscuro sobre oscuro). Ahora **disco blanco** (la
  «capa blanca» pedida por el dueño) sin blend. El separador «Donaciones · Escríbenos»
  del bloque legal pasa a un span centrado entre los dos enlaces.
- Verificado en cada cambio: 0 scroll, 1 h1, axe 0 violaciones; capturas de
  `donaciones` y del equipo móvil regeneradas. CSS `?v=13`.

Undécima pasada (2026-11-26): cierre de la primera etapa

- Último ajuste del dueño: las fotos del equipo en móvil suben de 56 a **72 px** (más
  visibles, la rejilla de dos columnas sigue intacta a 170 px por tarjeta). Verificado:
  0 scroll, 1 h1, axe 0 violaciones y 0 incomplete.
- Con esto cierra la primera etapa de revisión de las 8 pantallas de dir-b. Registro
  en `direction-approved.md` al día, 14 iteraciones documentadas en este archivo y
  rama `feat/prototipo-dir-b` con la etapa completa. Siguiente: lote 2 (Hazte socio/a
  + Recursos). CSS `?v=14`.

## 12 · Duodécima pasada (2026-11-26): lote 2, hazte socio/a y recursos

Segundo lote de la cobertura total: dos pantallas nuevas solo en `dir-b`; A y C siguen
congeladas con sus seis pantallas como histórico. Contenido minado del sitio real
(`src/pages/socios.astro` y `src/pages/recursos.astro` con sus componentes): copy
verbatim donde existe y nada inventado.

- **Socios**: héroe con Bella (`casa-photo`, etiqueta «Ya en casa · Bella») y lead
  verbatim «Tu apoyo constante nos permite seguir salvando vidas»; «¿Por qué
  hacerte socio?» con el párrafo completo publicado y los 5 beneficios verbatim con
  checks (el patrón de la ficha); tarjeta oscura «Cuota Anual Única» como ancla con
  40 €/año y la cita publicada «Menos de 4 euros al mes para asegurar que ninguna
  camada nazca en el desamparo», CTA al **formulario real de socios** (URL confirmada
  con la asociación en la spec 05) y panel lateral «Por confirmar con CER»: listado
  de clínicas conveniadas, fechas de asambleas y forma de pago de la cuota. Cierre
  dorado «Un formulario, un año de ayuda.».
- **Recursos**: héroe con Cristal y etiqueta de contexto «Recursos · CER Molina
  Segura» (el patrón de donaciones/colonias), lead verbatim; **5 tarjetas de
  documento** con iconos relevantes (libro abierto, hoja de protocolo, escudo en
  alerta, pluma de firma, pin de registro): los 4 títulos y descripciones publicados
  más el **modelo de registro de colonia**, al que el sitio real ya remitía desde su
  página de colonias. Ahí los enlaces de descarga apuntan a `#`: los archivos no
  existen, así que cada tarjeta marca «Pendiente de CER» y ofrece el `mailto:` real
  **con asunto** para pedirlo. La tarjeta del modelo de registro es ancha (2 columnas
  de la rejilla) por ser el documento al que llega el trámite de colonias. Banda
  oscura «Protección Jurídica Felina» a dos columnas con el panel «Casos que cubre el
  modelo» (abandono, maltrato, envenenamiento en la vía pública, verbatim de la
  descripción publicada) y el aviso «Respuesta en menos de 48 h» **atribuido**
  («según la web actual»), porque el compromiso no está confirmado por CER. Panel de
  transparencia a ancho casi completo (memoria, cuentas, calendario) que cierra la
  promesa que la sección de Donaciones ya hacía a Recursos.
- **Conexiones que abre el lote**: colonias («el modelo descargable llegará con la
  sección de Recursos» ahora enlaza `?screen=recursos`), voluntariado (las descargas
  remiten a Recursos), donaciones (su nota de transparencia enlaza Recursos) y el
  cierre de portada activa los tres enlaces; el span de Voluntariado tachado como
  «no incluida» era un residuo del lote 1 y se corrige. Pie: «Hazte socio/a» y
  «Recursos» ya navegan; «Noticias» y «Contacto» salen de la columna «Cómo ayudar»
  (no son formas de ayudar) y quedan solo en el menú móvil como «No incluida» hasta
  su lote.

### Verificación del lote

- `./verify.sh`: **66/66 vistas** (A y C × 6, B × 10) a 390/768/1440 con 0 scroll
  horizontal y 1 h1 visible, incluidas `?screen=socios` y `?screen=recursos`.
- Consola sin errores en las dos pantallas; los `<img>` de los héroes cargan con
  `fetchpriority="high"` y sin `loading="lazy"`.
- axe-core: **0 violaciones y 0 incomplete** en las dos pantallas a 390/768/1440. En
  la primera tirada saltó un `duplicate-id-aria`: el `h2#docs-title` de recursos
  colisionaba con el de voluntariado; renombrado a `recursos-docs-title`, y reparto
  de ids verificado único en el documento.
- Teclado: `←/→` recorren voluntariado → socios → recursos → portada (wrap) con foco
  en el h1 tras cada salto; `←` desde portada vuelve a recursos. Menú móvil a 390:
  abre, navega a socios y a recursos, se cierra al navegar y `Escape` devuelve el
  foco al botón.
- Clics: nav de escritorio, menú móvil, pie, cierre de portada, selector `.proto-top`
  y las tres conexiones nuevas (colonias, voluntariado, donaciones) navegando a
  `?screen=recursos`; `?screen=socios` en dir-a cae en portada (histórico congelado).
- Externos: 3 × formulario real de socios con `target="_blank"` y **7 `mailto:` con
  asunto** (duda de socios, los 5 documentos y la notificación de maltrato); el asunto
  del modelo de registro coincide con el del CTA de colonias.
- Ancla `#documentos`: héroe y barra móvil aterrizan a 96 px del borde superior
  (despeja el header fijo). Barra de adopción móvil: «Cuota anual · 40 €» con
  «Hacerme socio/a» al formulario, y «Documentos de CER» con «Ver documentos» al
  ancla.
- Sin em dash en el copy (R-02); `node --check` OK. CSS `?v=20261126-15`, JS
  `?v=20261126-5`.
- Capturas: `./shoot.sh` completo (B ya saca sus 10 pantallas) y fulls de las dos
  nuevas: `socios-{390,1440}{,-full}.png` y `recursos-{390,1440}{,-full}.png` en
  `captures/dir-b/`.

### Auditoría visual y corrección (2026-11-26, misma rama)

El visor GLM-5.3-Flash revisó las 4 capturas full y devolvió hallazgos priorizados.
Aplicados los procedentes + un falso positivo:

1. **Banda «Protección Jurídica Felina» medio vacía a 1440**: pasa a retícula de dos
   columnas con el panel «Casos que cubre el modelo» (verbatim de la descripción
   publicada), el patrón de la tarjeta de socios.
2. **Hueco en la segunda fila de la rejilla de documentos**: la tarjeta del modelo de
   registro pasa a ancha (2 columnas) con el pendiente y el CTA en columna derecha
   desde 680 px; de paso rompe la repetición exacta de las 5 tarjetas. Comprobado a
   1024 a petición del visor: pendiente en una línea, 0 scroll.
3. **Columna izquierda vacía en «¿Por qué hacerte socio?»**: el párrafo pasa a ser el
   completo publicado (incluida «Ser socio es ser el motor del cambio.») más una
   nota con filete que remite a los pendientes de la cuota; el cierre estrena titular
   «Un formulario, un año de ayuda.» para no duplicar la frase.
4. **Panel de transparencia poco contrastado y flotante**: pasa a fondo papel, borde
   fuerte y ancho casi completo.
5. **«Respuesta en menos de 48 h» sin etiqueta**: se mantiene por ser copy publicado,
   pero **atribuido** («según la web actual») y pegado al CTA, coherente con el
   criterio de marcar lo no confirmado.
6. **«Noticias» en la columna «Cómo ayudar» del pie**: fuera, junto a «Contacto»; la
   línea legal del pie pasa a anunciar el próximo lote. El «pendientes de de CER»
   que reportó el visor era una lectura errónea del texto de 11.5 px: el código dice
   «pendientes de CER.» sin duplicado.
7. Segunda pasada visual sobre las capturas corregidas: **A-F ✓ y sin defectos
   nuevos**. Su observación final (etiqueta «Ya en casa · Cristal» rara en una página
   de documentación) se resuelve con la etiqueta de contexto «Recursos · CER Molina
  Segura», el patrón que ya usan donaciones, colonias y voluntariado; el `alt`
  conserva la identidad de la gata.

- `design_lint.py` sigue sin Playwright en este entorno: sustituido por las capturas
  y las comprobaciones de agent-browser, como en las rondas anteriores.

Decimotercera pasada (2026-11-26): revisión del dueño del lote 2

El dueño no ve bien la transición entre el héroe y los documentos de
`?screen=recursos` («quitar el line separador, border top y hacer una mejor
transición de colores»): la sección reutilizaba la banda `donate-section` de
donaciones (fondo papel + border-top de 1 px a ancho completo) y, contra el crema
del héroe, quedaba un hairline duro sobre un salto de color casi imperceptible. Su
pegado de imagen no llegó a la sesión (este modelo no ve imágenes); el pantallazo
de las 22:21 en `~/Imágenes/Screenshots` se pasó al visor, que confirma la zona: dos
hairlines apiladas, el filete interno de la tarjeta del héroe y el border-top
full-width de `#documentos`, con el límite visual marcado por la línea, no por el
color.

Corrección: `#documentos` deja de usar la banda y fluye sobre el mismo crema
continuo que el héroe (el patrón de las modalidades de voluntariado); fuera el
border-top y el border-bottom. El ancla conserva su margen con
`#documentos{scroll-margin-top:96px}`. La vista del visor sobre las capturas nuevas
confirma la transición limpia en 390 y 1440: sin líneas a ancho completo, las
tarjetas delimitan la sección y el paso a la banda granate es directo, sin borde
residual.

- Verificado: 0 scroll y 1 h1 a 390/768/1440; el ancla «Ver los documentos» sigue
  aterrizando a 96 px del borde; axe 0 violaciones con 1 incomplete revisado a mano
  (flechas decorativas `aria-hidden` de los CTA, granate sobre papel ≈ 10.8:1).
  Capturas de recursos regeneradas. CSS `?v=20261126-16`.

## 13 · Decimoquinta pasada (2026-11-26): lote 3, noticias, contacto, gracias y 404

Tercer lote de la cobertura total: cinco pantallas nuevas solo en `dir-b` y **menú
completado** (15 pantallas); A y C siguen congeladas. Contenido minado del sitio real
(`src/pages/noticias/`, `src/pages/contacto.astro`, `gracias.astro`, `404.astro` y
`src/components/contacto/`): copy verbatim y nada inventado.

Decisión del dueño sobre el blog: las 4 entradas existentes (`src/content/blog`) se
muestran **tal cual están hoy en la web**, cada una con etiqueta «Por confirmar» y una
nota en la sección (eligió esa opción entre tres). Motivo del aviso previo: las cuatro
comparten la misma imagen de muestra (`blog-sample-img.webp`), la entrada de las 15
adicciones choca con los 10 «ya en casa» publicados, la de la ordenanza afirma un
cambio legal sin fuente y el «Gaticat» no aparece en ningún otro material de CER.

- **Noticias**: héroe con la foto real del blog (gato atigrado sobre una tabla, malla
  al fondo) y «Actualidad y Campañas»; rejilla de 4 tarjetas de texto (chip de
  categoría, fecha, título y entradilla verbatim) con «Por confirmar» en chip neutro y
  «Leer noticia completa» a `?screen=noticia&n=slug`. Ancla `#lista-noticias` a 96 px.
- **Ficha de noticia**: miga «Inicio / Noticias / Noticia», tarjeta papel con chip,
  fecha, titular, entradilla, la foto de muestra con pie explícito («la web actual usa
  esta misma foto en las cuatro entradas»), cuerpo convertido a HTML y «Otras
  entradas» en una columna al mismo ancho. Deep link inválido: aviso y primera entrada
  (el patrón de la ficha de gatos). El cuerpo de la entrada de diciembre adapta sus
  guiones largos a paréntesis (R-02) y las comillas rectas a «».
- **Contacto**: sin héroe fotográfico (la página real tampoco lo tiene; su «Hero» con
  la nota de cita previa está comentado en producción y no se usa), cabecera con
  «Estamos aquí para ayudarte», tarjeta de correo real (corte limpio tras la @ en
  móvil), redes como píldoras con nombre y pendientes de teléfono, dirección y
  horario. El formulario replica el real (Nombre, Asunto con sus 4 opciones, Email,
  Mensaje) como **demostración honesta**: validación nativa en vacío y, al enviar, un
  panel que explica Web3Forms, enlaza a «gracias» y ofrece el `mailto:` con asunto;
  «Volver al formulario» restaura los datos. Sin access_key ni envíos reales.
- **Gracias**: tarjeta centrada con check dorado y el copy real «¡Gracias por
  contactarnos!», más la nota del flujo Web3Forms.
- **404**: la foto real `404.webp` (gato blanco lamiéndose el hocico a hora dorada) a
  sangre con el degradado granate verbatim de la web actual, tarjeta papel de 480 px
  con el icono `Cat` (trazados exactos de `@lucide/astro`), «Esta página se ha
  escapado» y los dos botones reales. Encuadre ajustado a petición del visor:
  tarjeta estrecha en escritorio para no tapar la cara del gato y velo más claro
  con el gato centrado en móvil.

Maquinaria: `SCREENS` += `noticias noticia contacto gracias 404`, `POSTS` embebidos
con los 4 cuerpos, parámetro `n` con fallback y aviso, `titles`, casos de la barra
móvil, `verify.sh`/`shoot.sh` con el caso `noticia`, selector de entrada con las 5
nuevas y activación de los últimos enlaces desactivados (nav, menú móvil y pie: 0
ítems «no incluida»). Pie y cierre de portada anuncian la cobertura completa.

### Verificación del lote

- `./verify.sh`: **81/81 vistas** (A y C × 6, B × 15) a 390/768/1440 con 0 scroll
  horizontal y 1 h1 visible.
- axe-core: **0 violaciones** en las 5 pantallas a los tres anchos, con dos
  cazas-errores en el camino: el 404 arrancó con `btn-outline-light` y `form-note-dark`
  (colores para fondo oscuro) sobre su tarjeta papel, corregidos a `btn-ghost` y
  `form-note`; y la ficha saltó por `heading-order` (el «###» del markdown bajaba de
  h1 a h3), corregido a h2 con el mismo tamaño. Los «incomplete» restantes se revisan
  a mano: la flecha decorativa de «Volver al blog» (granate sobre papel ≈ 10.8:1) y
  un artefacto de la primera tirada del 404 con la foto aún sin decodificar, que
  desaparece al repetir la auditoría.
- Teclado: `←/→` recorren recursos → noticias → noticia → contacto → gracias → 404 →
  portada (wrap) con foco al h1; `←` desde portada vuelve a la 404.
- Flujo de noticias: clic en la 2ª tarjeta → ficha del «Gaticat» (migas, URL y 3
  «Otras entradas» al día); clic entre fichas; `n=no-existe` con aviso y primera
  entrada.
- Formulario: submit vacío → validación nativa; relleno → panel de demostración con
  foco al titular; «Volver al formulario» conserva los datos; «Ver la página de
  gracias» navega. Barra móvil correcta en las 5 pantallas (en gracias y 404 se
  oculta al asomar el pie, comportamiento previsto).
- Menú móvil con 0 ítems desactivados, pie y nav activos, selector y `&shot=1`.
- Capturas: `./shoot.sh` (27 vistas) y fulls de las 5 nuevas. Se detectó que la
  primera captura full tras relanzar el navegador salía a 1280 px (el `set viewport`
  no prende sin página abierta): regeneradas abriendo la página antes de fijar el
  viewport, con dimensiones verificadas una a una.

### Auditoría visual y corrección (2026-11-26, misma rama)

Primera pasada del visor sobre las 10 fulls: 8 correcciones priorizadas, todas
aplicadas. Regenerar `noticias-390-full` (era una captura de escritorio por el bug de
viewport), corte del correo tras la `@` con `<wbr>`, velo del 404 más claro y gato
centrado en móvil, tarjeta del 404 a 480 px en escritorio (la cara del gato queda
fuera), kicker de «gracias» centrado sin raya, miga de la ficha sin repetir el
titular y «Otras entradas» a una columna al ancho del artículo, chips «Por confirmar»
neutros (distintos de los chips de categoría dorados) con menos repetición del texto
de pendiente, redes de contacto como píldoras con nombre y aire en el separador del
pie. Segunda pasada: **A-I ✓ y sin defectos nuevos relevantes**; dos notas menores no
bloqueantes (el pie de las tarjetas de noticias va justo a 390 y el gato del 404 móvil
ganaría con un velo aún más ligero).

- `design_lint.py` sigue sin Playwright en este entorno: sustituido por las capturas
  y las comprobaciones de agent-browser, como en las rondas anteriores.

Decimosexta pasada (2026-11-26): revisión del dueño del lote 3, el listado pasa a slider

El dueño aprueba las pantallas del lote 3 salvo el listado de noticias: en escritorio
la rejilla 2×2 «muestra todo de golpe», no aprovecha el ancho y no planifica qué pasa
cuando haya muchas entradas; las «Otras entradas» de la ficha tampoco le gustan. Su
propuesta: «un slider con el título y la carátula… que vayas moviéndote para ver las
nuevas noticias».

- **Slider de noticias**: la rejilla pasa a un raíl horizontal con scroll-snap que
  sigue siendo raíl en escritorio (tarjetas de 400 px, tres completas y la cuarta
  asomando 118 px a 1440). Cada tarjeta lleva **carátula 3:2**, chip de categoría,
  fecha, título y pie con «Por confirmar» + «Leer noticia completa». Flechas ‹ ›
  junto al titular: botones reales con estado deshabilitado en los extremos (el raíl
  «descansa» en el punto de snap del relleno, 20/32/48 px según ancho, el mismo
  comportamiento que los raíles de gatos; la máquina de estados usa ese origen).
  Teclado: foco en el raíl y las flechas lo desplazan sin cambiar de pantalla
  (guarda ampliada a `[data-news-rail]`).
- **Carátulas honestas**: la web real comparte una única imagen de muestra entre las
  cuatro entradas. La 1ª tarjeta usa esa portada publicada; las otras tres usan
  fotos reales del repositorio (Bruma, Abigail, Cosmo) con píldora visible «Portada
  provisional». La ficha muestra la carátula de su entrada con el pie correspondiente
  («Imagen de muestra…» o «Portada provisional pendiente de CER.»).
- **Paginado planificado**: nota visible en la sección: la web real paginará el
  listado a partir de diez entradas; hoy son cuatro y el raíl desliza con cualquier
  número.
- **«Otras entradas»** en la ficha: mismo raíl con las tres restantes, flechas
  propias y el artículo a 780 px alineado con el origen del raíl.

- Verificado: `./verify.sh` 81/81 vistas a 390/768/1440 con 0 scroll y 1 h1; axe 0
  violaciones en noticias y noticia (el «incomplete» de siempre en la flecha
  decorativa); clics ‹ › y estados deshabilitados en los dos raíles y a los tres
  anchos, con `scrollTo` absoluto acotado (el `scrollBy` suave acumulaba deriva y el
  «anterior» no aterrizaba); clic en la 2ª tarjeta → ficha del «Gaticat» con su
  carátula provisional y pie correcto. QA visual del visor: el raíl llena el ancho,
  carátulas bien recortadas, etiquetas legibles, «listo para presentar» con una
  mejora pedida (más asomo de la 4ª tarjeta en escritorio) aplicada: tarjeta de 420
  a 400 px, asomo medido de 118 px. Su nota sobre una «franja roja» en el borde de
  algunas carátulas es contenido de las propias fotos al recortar 3:2, no CSS. La
  columna derecha del artículo de la ficha quedaba aireada por diseño (columna de
  lectura alineada con el origen del raíl); el dueño pide centrarla al no haber
  aside (sitio público sin anuncios): `.noticia-stage` con `margin-inline:auto`,
  artículo y raíl de «Otras entradas» centrados y medidos simétricos (330/330 px a
  1440, 32/32 a 768, 20/20 a 390), 0 scroll y 1 h1. CSS `?v=20261126-19`.

Decimoséptima pasada (2026-11-26): reorganización del prototipo

Petición del dueño: que `http://localhost:4400` abra el prototipo elegido de forma
directa, y ordenar `prototypes/` (demasiadas cosas, las direcciones no escogidas a un
archivo y nombres mejores). Confirmado con él punto por punto y ejecutado con `git mv`
(el historial se conserva):

- **`web/`** es ahora la única base, aplanada: lo que era
  `design-demos/dir-b/` (shell, 15 pantallas) vive directamente en `web/` con sus
  `assets/` al lado. Sus rutas internas pasan de `../assets/` a `assets/` (34
  correcciones en index.html, style.css y app.js).
- **`no-escogido/`** guarda el histórico de la elección: `dir-a/` y `dir-c/`
  congeladas con sus rutas apuntando a `../../web/assets/` (dos niveles arriba
  desde sus shells; 87 correcciones en sus seis archivos — la primera pasada usó un
  nivel y el humo con imágenes forzadas la cazó, porque las perezosas del raíl la
  escondían), el selector A/B/C original (sus enlaces a la B apuntan a `../web/`),
  `directions.md`, `thumbs.html` y sus capturas, con un `LEEME.md` que lo explica.
- **`prototypes/index.html`** redirige a `web/index.html`: el servidor sigue siendo
  `python3 -m http.server 4400 --directory prototypes` y `localhost:4400` entra
  directo al prototipo.
- **Scripts simplificados a la elegida**: `verify.sh` (15 pantallas × 3 anchos = 45
  vistas) y `shoot.sh` (30 capturas) solo prueban `web/`; `make-netlify.sh`
  empaqueta el shell directamente (el ZIP abre en el prototipo, sin selector ni
  direcciones) y se regenera fresco (el anterior era anterior a los lotes 2 y 3).
- `PROMPT.md` y los briefs de los lotes, a `web/historial/`; los dos README
  reescritos al estado actual; `.gitignore` con las rutas nuevas de capturas; fuera
  el `skills-lock.json` y el `.claude/`/`.agents/` de tools (todo regenerable).

- Verificado tras el movimiento: redirect de `localhost:4400` funcional;
  `./verify.sh` **45/45 vistas** con 0 scroll y 1 h1; humo de las 15 pantallas con
  imágenes cargando desde la nueva ruta; el histórico abre (selector, dir-a y
  dir-c con fotos y fuentes); capturas regeneradas con el nuevo `shoot.sh` y ZIP
  fresco comprobado con `unzip -t`.
