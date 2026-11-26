# Brief · Añadir «Sobre nosotros» y «Donaciones» a los prototipos

Este es el prompt/contenido común para las tres direcciones. Cada subagente trabaja
**solo en su carpeta** (`design-demos/dir-a`, `dir-b` o `dir-c`) y adapta estas dos
páginas a su lenguaje visual. No se toca `src/`, `public/`, el selector raíz ni las
otras direcciones.

## 1 · Qué hay que añadir

Dos pantallas nuevas en el shell de cada dirección:

```
?screen=nosotros      → Sobre nosotros
?screen=donaciones    → Donaciones
```

El shell pasa de 4 a 6 pantallas:

```
portada · listado · ficha · adoptar · nosotros · donaciones
```

- `document.title` y `aria-current` correctos por pantalla.
- `←/→` recorre las 6 pantallas con wrap; `1/2/3` cambia de dirección conservando
  la pantalla.
- Los enlaces de dirección de la barra conservan `?screen=` (y `c=` solo en ficha).
- `&shot=1` sigue ocultando la barra.
- La barra está a 64 px del borde inferior (para no chocar con el badge de Netlify)
  y no debe generar scroll horizontal a 390 px. Si al añadir dos pantallas crece,
  ajusta el hueco del pie y comprueba que no tapa contenido.
- En la nav real (desktop, menú móvil y pie), **«Sobre nosotros» y «Donaciones» dejan
  de ser spans desactivados** y pasan a ser enlaces a `?screen=nosotros` y
  `?screen=donaciones`. Las otras secciones no prototipadas siguen desactivadas.

## 2 · Reglas comunes

- **Montserrat** es la única tipografía (400–900). Nada de serif.
- Paleta: crema `#f9f7f2`, granate `#800000`, granate profundo `#4a0404`,
  dorado `#d4af37`, dorado claro `#f0e3b0`. El dorado nunca como texto sobre claro.
- Mobile-first 390 px; cuerpo ≥16 px; objetivos ≥44 px; 0 scroll horizontal;
  un `h1` visible por pantalla; contraste AA.
- Movimiento vivo controlado: reveals, stagger, hover, contadores reales y transición
  de pantalla; `prefers-reduced-motion` lo desactiva. Nada de librerías nuevas.
- Fotos con `aspect-ratio` + `object-fit: cover` (logos en `contain`). Nada de stock.
- **Nada inventado**: ni nombres de personas, ni testimonios, ni cargos, ni cifras,
  ni eventos, ni cuentas bancarias distintas de la real. Lo que falte se marca
  **«Pendiente de CER»**.

## 3 · Fotos reales disponibles

En `prototypes/design-demos/assets/web/` (ya optimizadas, 1600 px de ancho):

| Archivo | Qué muestra | Uso sugerido |
| --- | --- | --- |
| `historia.webp` | Gato atigrado sentado al aire libre, con dos cuencos rojos | Hero/historia de «Sobre nosotros» |
| `colonias.webp` | Varios gatos comiendo en unas escaleras | Colonias / método CER |
| `metodo.webp` | Gato gris bajo una mesa verde, con otro gato al fondo | Método CER / donaciones |
| `refugio.webp` | Gato blanco tumbado en el campo | Hero de «Donaciones» o cierre |

También se pueden usar las fotos reales de gatos de `design-demos/assets/cats-photo/` y
`design-demos/assets/casa-photo/`. No usar `tmp-personal-team.jpg` ni las fotos de stock.

## 4 · Sobre nosotros — contenido obligatorio

### 4.1 Hero
- Kicker: «Quiénes somos» o «CER Molina Segura».
- `h1`: «Sobre nosotros» (puede llevar una palabra en granate/dorado).
- Entradilla: «CER Molina Segura es una asociación de Molina de Segura (Murcia)
  dedicada al cuidado y la gestión ética de las colonias felinas. Rescatamos,
  esterilizamos, acompañamos y buscamos familia a los gatos que lo necesitan.»
- Una foto real (`historia.webp` o `refugio.webp`).

### 4.2 Historia
- Kicker: «Desde 2015».
- Texto base del sitio actual, sin añadir hitos ni premios:
  > CER Molina Segura nació de la necesidad de dar voz a quienes no la tienen en
  > nuestras calles. Lo que comenzó como un pequeño grupo de voluntarios hoy es
  > una organización dedicada a la gestión ética felina. Nuestra trayectoria está
  > marcada por la resiliencia y el amor incondicional, trabajando día a día para
  > que Molina de Segura sea un lugar de convivencia entre ciudadanos y colonias
  > felinas.
- No inventar fechas intermedias. Si se quiere una línea de tiempo, solo
  «2015 · empieza el grupo» y «Hoy · asociación y colonias», marcando que los hitos
  concretos están pendientes de CER.

### 4.3 Lo que nos guía (3 valores, texto actual)
1. **Bienestar animal** — «Priorizamos la salud física y emocional de cada gato que
   rescatamos o gestionamos.»
2. **Compromiso ético** — «Nuestras acciones se rigen por el respeto absoluto a la
   vida y la dignidad animal.»
3. **Transparencia** — «Informamos puntualmente de cada campaña, donación y
   resultado de nuestro trabajo.»

### 4.4 Método CER
- Kicker: «Gestión ética».
- `h2`: «¿Por qué el Método CER?»
- Entradilla: «El método Captura, Esterilización y Retorno es la herramienta para
  controlar la población felina garantizando su bienestar.»
- Tres bloques:
  - **C · Captura** — «Trampas selectivas que no causan estrés ni dolor.»
  - **E · Esterilización** — «Control veterinario y marcado de oreja identificativo.»
  - **R · Retorno** — «Vuelta a su colonia de origen con alimentación controlada.»
- Foto `metodo.webp` o `colonias.webp`.

### 4.5 Qué hace CER
Cuatro bloques con contenido real, sin cifras inventadas:
- **Colonias felinas**: alimentación controlada, seguimiento y gestión ética.
- **Adopciones**: 14 gatos en adopción y 10 finales felices (cifras reales).
- **Casas de acogida**: hogares temporales mientras llega la adopción.
- **Voluntariado**: se cuenta fuera de este prototipo; marcar «Pendiente de CER»
  si se quiere un enlace o un formulario.

### 4.6 Equipo
- `h2`: «El equipo».
- **No usar los nombres ni la foto temporal del sitio actual** (María López, Juan
  Pérez, Ana Belén, `tmp-personal-team.jpg`). Son placeholders.
- Mostrar un bloque honesto: «Nombres, cargos y fotos del equipo: pendiente de CER.»
  Se pueden usar tres tarjetas de roles sin nombre («Coordinación», «Colonias»,
  «Adopciones») con la etiqueta «Pendiente de CER», o una sola tarjeta.
- No inventar personas.

### 4.7 Transparencia y cierre
- Bloque pequeño: «Aviso legal, estatutos y memoria de actividades: pendiente de CER.»
- CTA: «Adoptar» → `?screen=adoptar`; «Donar» → `?screen=donaciones`;
  «Escríbenos» → `mailto:cermolinadesegura@gmail.com`.

## 5 · Donaciones — contenido obligatorio

### 5.1 Hero
- Kicker: «Donaciones».
- `h1`: «Tu ayuda salva vidas» (texto actual) o «Donaciones».
- Entradilla: «Hay muchas formas de colaborar: transferencia, Teaming, material o
  apadrinamiento. Elige la que mejor se adapte a ti.»
- Foto real (`refugio.webp` o `metodo.webp`).

### 5.2 En qué se usa
Bloques sin importes inventados:
- Esterilizaciones y control veterinario.
- Alimentación de las colonias.
- Medicación y cuidados.
- Material para casas de acogida (mantas, transportines, arena).
- Difusión y concienciación.
No poner porcentajes, metas ni cifras que no estén publicadas.

### 5.3 Formas de donar
1. **Transferencia**
   - IBAN real: `ES27 0049 4677 2128 1617 3399`
   - Beneficiario: `ASOCIACION COLONIAS FELINAS CER MOLINA DE SEGURA`
   - Texto: «Ideal para donaciones recurrentes o importes mayores.»
   - Se puede añadir un botón «Copiar IBAN» (JS) si encaja en la dirección.
2. **Teaming**
   - «Solo 1 € al mes. Pequeños gestos que hacen grandes cambios.»
   - Enlace real: `https://www.teaming.net/cermolinadesegura`
3. **Material**
   - Pienso seco y latas, medicación básica, mantas, transportines, arena.
   - **Puntos de recogida: pendiente de CER.** No usar «Clínica Veterinaria X,
     Tienda Y» (son placeholders del sitio actual).
4. **Apadrinamiento**
   - «Si no puedes adoptar, puedes apadrinar a un gato o una colonia. Escríbenos y
     CER te cuenta cómo funciona.»
   - Enlace: `mailto:cermolinadesegura@gmail.com`
   - No prometer fotos/actualizaciones si no está confirmado; se puede decir
     «CER os contará el proceso».
5. **Empresas y colaboraciones**
   - «¿Eres una empresa? Escríbenos para colaborar.»
   - `mailto:cermolinadesegura@gmail.com`

### 5.4 Transparencia
- «Cada campaña y cada donación se informan. La memoria de actividades y las cuentas
  están pendientes de CER.»
- No inventar desgravaciones ni importes.

### 5.5 Eventos
- **No usar los eventos inventados del sitio actual** («Mercadillo Solidario 15 Ene»,
  «Charla 22 Ene»).
- Mostrar: «Calendario de eventos: pendiente de CER.» Si se quiere, un bloque con
  un icono de calendario y la etiqueta.

### 5.6 FAQ (respuestas honestas)
- **¿Puedo donar material?** Sí: pienso, latas, medicación básica, mantas,
  transportines y arena. Puntos de recogida pendientes de CER.
- **¿Puedo apadrinar?** Escríbenos y CER te cuenta el proceso.
- **¿Desgrava?** Pendiente de CER; consúltanos.
- **¿Cómo sé que la donación llega?** CER informa de campañas y resultados; la
  memoria está pendiente de CER.
- **¿Hay pago online?** En este prototipo no; transferencia y Teaming.

### 5.7 CTA final
- «Transferencia» (IBAN visible), «Unirme a Teaming» (enlace), «Escribir a CER»
  (`mailto`).

## 6 · Personalidad por dirección

### A · Tablón vivo
- «Sobre nosotros»: hoja editorial/tablón, titular grande, historia con foto que
  sangra, valores como avisos, método CER como tres sellos, equipo pendiente como
  una nota honesta, transparencia como pie de tablón.
- «Donaciones»: aviso público con el IBAN en una tarjeta destacada, Teaming como
  sello, material como lista de tablón, eventos pendientes como nota, CTA claro.
- Movimiento: avisos escalonados, sello que gira, reglas doradas, cinta.

### B · Casa de acogida
- «Sobre nosotros»: relato doméstico con fotos grandes, tarjeta superpuesta,
  timeline suave, valores en tarjetas redondeadas, método CER en tres pasos.
- «Donaciones»: página cálida de «cómo ayudar», tarjetas suaves, transferencia y
  Teaming como dos tarjetas grandes, material en lista doméstica, cierre con foto.
- Movimiento: reveals tipo muelle, zoom contenido, barra de adopción si encaja.

### C · Cartel de colonia
- «Sobre nosotros»: hoja cívica con «CER» grande, bloques C/E/R, cifras reales,
  valores como columnas, equipo pendiente como recuadro de aviso.
- «Donaciones»: cartel de campaña con el IBAN en un bloque granate/dorado, Teaming
  como banda, material como lista pública, eventos pendientes como nota.
- Movimiento: marquesina, contadores, bloques que se desplazan.

## 7 · Verificación antes de entregar

- 6 pantallas × 390/768/1440: 0 scroll horizontal y 1 `h1` visible.
- `?screen=nosotros` y `?screen=donaciones` cargan y actualizan título/aria-current.
- Nav desktop, menú móvil y pie: «Sobre nosotros» y «Donaciones» navegan; las demás
  secciones siguen desactivadas.
- Barra: 6 pantallas, `←/→`, `1/2/3`, `&shot=1`; sin solaparse con el badge de
  Netlify (barra a 64 px) ni generar scroll horizontal a 390.
- Fotos con `object-fit: cover` y `aspect-ratio`; 0 imágenes rotas.
- `prefers-reduced-motion` deja todo visible y sin animación.
- Sin nombres, testimonios, eventos, cifras ni datos inventados; los huecos llevan
  «Pendiente de CER».

## 8 · Entrega

- Solo los archivos de tu carpeta: `design-demos/dir-X/index.html`, `style.css`,
  `app.js`.
- No edites `design-demos/index.html`, `thumbs.html`, `directions.md`, el ZIP ni
  las otras direcciones; la integración la hace el agente principal.
- Responde con: pantallas añadidas, archivos tocados, qué has verificado y cualquier
  desviación.
