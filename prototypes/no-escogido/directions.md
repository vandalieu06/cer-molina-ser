# Seis candidatas → tres direcciones

Encargo: rediseñar la interfaz de CER Molina Segura, no una landing. Cuatro plantillas
(portada, listado, ficha, cómo adoptar), navegación completa de 10 apartados y tarea
principal «adoptar», con el material real de CER.

## Brief de esta ronda

- **Tipografía única: Montserrat** (400–900), la que eligió el cliente y usa el sitio real.
  Nada de Fraunces ni Lora. La diferencia entre direcciones está en la estructura, la escala,
  el color y el movimiento, no en la familia tipográfica.
- **Movimiento vivo pero controlado**: entradas escalonadas, hover, contadores reales,
  transición entre pantallas y filtros animados. Nada de parallax gratuito ni adornos infinitos.
- **Sin marcos de dispositivo ni iframes**: las páginas se sirven responsive a sangre; el
  dueño las inspecciona con su propio visor móvil.
- **Identidad intacta**: crema `#f9f7f2`, granate `#800000`, dorado `#d4af37` (solo como
  superficie con texto oscuro), tarjetas redondeadas y fotos reales.
- **Nada inventado**: 14 gatos, 10 adoptados, 7 machos, 7 hembras, 2 gatitos; huecos de CER
  marcados como pendientes.

Las seis tarjetas se construyeron con el mismo contenido real y el mismo juego de fotos
(`../assets/cats-photo`, `../assets/casa-photo`, recortes de las fichas originales). Las seis
se dibujan como miniatura de 520 × 330 en `thumbs.html` antes de elegir tres.

---

## 1 · Tablón vivo — Irma Boom (mejor diseñador, editorial de calle)

- **Lógica y fuente**: Irma Boom y el tablón de anuncios del centro cívico. Se toma su forma
  de editar, no una obra: jerarquía tipográfica, reglas finas, espacio que no se rellena.
- **Qué se toma**: retícula asimétrica, Montserrat 900 con tracking cerrado para los titulares,
  reglas doradas de 1 px como separadores, una sola «chincheta» visual por pantalla (sello,
  cifra o foto), tarjetas que se leen como avisos.
- **Material protagonista**: retrato recortado del gato + ficha original como cartel secundario.
- **Esqueleto**: hoja editorial con bloques que se leen de arriba abajo; el listado es un
  «listín» compacto en móvil y una retícula de avisos en escritorio.
- **Dónde está la valentía**: la portada abre con una frase editorial larga y una foto que
  sangra, no con un hero de plantilla.
- **Movimiento**: los avisos entran escalonados; el sello gira al hover; una cinta superior
  con datos reales se desplaza despacio; los subrayados se dibujan.
- **form viene de**: el tablón del centro cívico y las fichas que CER comparte en Instagram;
  por eso el papel, el sello y la ficha original conviven, pero sin nostalgia de periódico.

## 2 · Cartel de colonia — Studio Dumbar (mejor diseñador, cartel cívico)

- **Lógica y fuente**: Studio Dumbar y la tradición del cartel cívico: tipografía enorme,
  campos de color planos, información pública legible a distancia. Sin copiar una pieza.
- **Qué se toma**: granate y dorado como bloques de superficie (nunca dorado como texto sobre
  claro); Montserrat 800/900 con tracking cerrado; retícula visible de 1 px; cifras reales
  (14 / 7 / 7 / 2) como estructura, no como decoración.
- **Material protagonista**: foto cuadrada del gato dentro de un marco de color, con cinta
  dorada de estado.
- **Esqueleto**: bandas horizontales de color; listado en cuadrícula densa de 2 columnas en
  móvil; ficha como tabla de datos con foto grande.
- **Dónde está la valentía**: el titular ocupa la mitad del ancho y la cifra «14» se convierte
  en el objeto gráfico de la portada.
- **Movimiento**: marquesina tipográfica con datos reales, cifras que cuentan al entrar en
  vista, bloques que se desplazan y hover seco y rápido.
- **form viene de**: las campañas municipales de Molina de Segura y los carteles de «se busca
  familia» pegados en la calle. La información pública se lee a distancia.

## 3 · Casa de acogida — Woodgreen / Battersea (referencia real)

- **Lógica y fuente**: webs de adopción reales, verificadas y capturadas: Woodgreen (foto a
  sangre + tarjeta superpuesta) y Dogs Trust (bloque de color partido, titular enorme, CTA
  tipo píldora). Capturas en `captures/refs/woodgreen.png` y `captures/refs/dogstrust.png` (dentro de esta misma carpeta).
- **Qué se toma**: la foto manda; una tarjeta de texto de 24–28 px de radio se superpone a la
  foto en escritorio y baja debajo en móvil; el CTA de adopción queda siempre a mano (barra
  inferior flotante en móvil); el listado usa tarjetas de foto grande, no miniaturas.
- **Material protagonista**: primer plano del gato, sin marco; el nombre como pie de foto.
- **Esqueleto**: página doméstica y apilada, con raíles horizontales de gatos y una banda de
  «ya en casa»; la ficha es una foto grande con una tarjeta de datos encima.
- **Dónde está la valentía**: la barra inferior de adopción y la tarjeta que se superpone a la
  foto; el resto se mantiene tranquilo.
- **Movimiento**: reveals suaves tipo muelle, zoom contenido en las fotos, barra de adopción
  que sube al hacer scroll y transición doméstica entre pantallas.
- **form viene de**: la casa de acogida: fotos de gatos en sofás, mantas y ventanas; el sitio
  se comporta como el recibidor de una casa, no como un tablón administrativo.

## 4 · Directorio de la casa — The Modern House (referencia real) · descartada

- **Lógica y fuente**: el directorio de una inmobiliaria de autor (The Modern House):
  búsqueda + filtros + fichas con foto grande y datos escuetos.
- **Qué se toma**: barra de filtros pegajosa, contador de resultados, ficha con foto fija y
  datos a la derecha, estados vacíos claros.
- **Por qué se descarta**: con Montserrat y sin el componente editorial se convierte en un
  directorio genérico de tarjetas; la claridad es buena, pero no aporta carácter propio y se
  parece demasiado a la dirección 1 sin su gracia.

## 5 · Ficha de observatorio — rueda web nº 7 (Cosmic Retro-Futurism) · descartada

- **Lógica y fuente**: rueda de segundos (26): estilo web nº 7, Cosmic Retro-Futurism;
  reinterpretado con la paleta de CER, no con azul cobalto.
- **Qué se toma**: papel crema, líneas finas, círculos concéntricos, sensación de archivo.
- **Por qué se descarta**: el gesto «observatorio» no ayuda a adoptar y empuja la página hacia
  un objeto temático; el movimiento sería decorativo, justo lo que esta ronda evita.

## 6 · Hoja de archivo — rueda este nº 3 (Republic-Era Book Jacket) · descartada

- **Lógica y fuente**: rueda este (26 % 12 + 1 = 3), libro de la República: papel, doble
  filete, título vertical y un solo acento rojo.
- **Qué se toma**: doble filete, papel crema, título en columna vertical, sello de tinta.
- **Por qué se descarta**: es exactamente el registro clásico y formal que el dueño ha
  rechazado; la verticalidad además resta claridad en móvil.

---

## Elección para las tres direcciones completas

1. **Tablón vivo** (candidata 1) — el carácter editorial y comunitario, ahora con movimiento.
2. **Cartel de colonia** (candidata 2) — la energía cívica y la legibilidad de cartel.
3. **Casa de acogida** (candidata 3) — la fotografía y la calidez doméstica.

Las candidatas 4, 5 y 6 quedan como alternativas en `thumbs.html`. La 4 es un patrón de
claridad sin carácter; la 5 y la 6 son ejercicios temáticos/clásicos que no se llevan a las
cuatro plantillas.
