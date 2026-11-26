Contexto: `/home/jhonnyc/Dev/projects/personal-works/cer-molina-ser` es la web estática (Astro + Tailwind) de **CER Molina Segura**, una asociación de colonias felinas de Molina de Segura (Murcia). Contenido en español.

Tarea: **rediseñar la interfaz del sitio**, no una landing, prototipando con las skills **`huashu-design`** y **`prototype`**.

Antes de nada: carga `huashu-design` y `prototype`; lee `huashu-design/references/directions.md`, `huashu-design/references/workflow.md` y `prototype/UI.md`. Respeta el gate de 3 direcciones y el selector multipantalla. Trabaja en `prototypes/design-demos/`.

## Qué se rediseña

Las cuatro plantillas que definen la web, más dos páginas de contenido:

1. Portada
2. Listado de gatos (directorio con filtros por sexo y edad y buscador)
3. Ficha de un gato
4. Cómo adoptar
5. Sobre nosotros
6. Donaciones

Cada dirección entrega **un shell con las seis pantallas**, compartiendo una hoja de estilos y una cabecera y pie comunes, con la **navegación completa del sitio** (10 apartados, con submenú en Adopciones). Nada de una sola página de scroll ni de carpetas con páginas sueltas.

## Formato de entrega (obligatorio)

Cada dirección es **un archivo HTML + CSS + JS** con seis pantallas:

```
dir-a/index.html?screen=portada
dir-a/index.html?screen=listado
dir-a/index.html?screen=ficha&c=lila
dir-a/index.html?screen=adoptar
dir-a/index.html?screen=nosotros
dir-a/index.html?screen=donaciones
dir-a/index.html?screen=listado&shot=1
```

- Barra de prototipo flotante abajo-centro: grupo de direcciones A/B/C y grupo de pantallas; `←/→` cambia pantalla, `1/2/3` cambia dirección; URL con `history.replaceState`; se oculta con `&shot=1`.
- **Sin marcos de dispositivo, sin iframes y sin barra de navegador falsa.** El dueño inspecciona el responsive con su propio visor a 390/768/1440.
- La nav real en todas las pantallas: Inicio → portada, Gatos en adopción → listado, Cómo adoptar → adoptar; ficha por `?c=slug`. Las secciones no prototipadas van desactivadas.
- `index.html` es el selector de entrada, no una galería de capturas enmarcadas: tres tarjetas A/B/C con enlaces directos a cada pantalla.

## Público y prioridad

Mayoría del tráfico en móvil, gente del municipio. Tarea principal: **adoptar**. Tarea secundaria: informarse (colonias, donar, voluntariado, contacto). Mobile-first de verdad: diseñar a 390px primero, cuerpo ≥16px, objetivos ≥44px, cero scroll horizontal.

## Tipografía y estilo

- **Montserrat es la tipografía del sitio y la eligió el cliente.** Es la única familia permitida, en todos los pesos (400–900). Prohibido Fraunces, Lora o cualquier otra.
- Conservar la identidad: crema `#f9f7f2`, granate `#800000`, dorado `#d4af37`, tarjetas redondeadas y fotos reales. El dorado nunca como texto sobre fondo claro (da 2:1); solo como superficie con texto oscuro.
- **Movimiento vivo pero controlado**: reveals con `IntersectionObserver`, stagger 40–60 ms, hover/press, contadores reales, transición de pantalla 180–220 ms y filtros animados. Solo `transform`/`opacity`; `prefers-reduced-motion` lo desactiva. Nada de blobs infinitos, parallax gratuito ni emojis.
- **Fotos con proporción controlada**: cada foto va en una caja con `aspect-ratio` y `object-fit: cover` (los logos, en `contain`). Ninguna imagen se estira ni se muestra con una proporción distinta a la de su caja. Los recortes se centran en el gato y no incluyen el texto del cartel ni las flechas decorativas.
- Menos clásico y formal: la ronda anterior usaba serif editorial y resultó demasiado estática. Ahora la energía sale de la estructura, la escala, el color y el movimiento, no de una tipografía de época.

## Material real (obligatorio)

- `prototypes/design-demos/assets/cats/*.webp`: las 14 fichas reales en adopción.
- `prototypes/design-demos/assets/cats-photo/*.webp`: recortes limpios de esas fichas.
- `prototypes/design-demos/assets/casa/*.webp` y `prototypes/design-demos/assets/casa-photo/*.webp`: 10 gatos ya adoptados.
- `prototypes/data/cats.json`: navegación de 10 apartados, los 14 gatos con sexo, edad, carácter y casos especiales, y las cifras reales (7 machos, 7 hembras, 2 gatitos).
- `prototypes/design-demos/assets/logo.webp`, email y redes de CER.

Nada de nombres de personas, testimonios, cifras ni fotos de stock. Lo que falte de CER (aviso legal, equipo, fotos del refugio, dirección y teléfono) se marca como pendiente.

## Lo que ya se intentó y se rechazó

- **Una landing** de scroll largo con tres enlaces y titular enorme: rechazada, "no es lo que buscamos".
- **Tres shells utilitarios** con las cuatro plantillas y la navegación correcta, pero sin el estilo del sitio: rechazados, "hemos perdido el estilo moderno".
- **Tres direcciones con Fraunces/Lora**: rechazadas por clásicas y formales, y por no respetar la tipografía que eligió el cliente.
- **Páginas sueltas + índice con capturas**: rechazado como formato de evaluación; falta un selector para ir pantalla por pantalla.

No repitas ninguno de esos extremos.

## Entrega

`prototypes/design-demos/` con:

- `dir-a/`, `dir-b/`, `dir-c/`: cada una con `index.html` (shell de 6 pantallas), `style.css` y `app.js`;
- `index.html`: selector de entrada con las tres direcciones y enlaces a cada pantalla;
- `assets/`: fotos, logo y Montserrat del runtime;
- `directions.md`: seis candidatas y elección;
- `thumbs.html`: miniaturas de las seis;
- `captures/`: capturas 390/1440 sin marcos, con `&shot=1`;
- `direction-approved.md` cuando el dueño elija dirección;
- `make-netlify.sh`: genera el ZIP de Netlify desde esta única carpeta;
- `netlify.toml`, `robots.txt`, `_headers`, `LEEME.txt`.

No hay una segunda copia del prototipo para Netlify: `design-demos/` es la única base y
el ZIP se genera con `./make-netlify.sh`.

## Verificación obligatoria antes de entregar

Con `agent-browser` (ya instalado; si los scripts de huashu piden Playwright, usa agent-browser para las capturas):

- 0 scroll horizontal a 390/768/1440 en las 6 pantallas de cada dirección (18 vistas).
- Un solo `h1` visible por pantalla.
- Navegación completa y funcional; menú móvil abre, cierra y sale con Escape.
- Filtros del listado funcionando, incluido el estado vacío.
- Ficha por `?screen=ficha&c=slug` mostrando el gato correcto; slug inválido con aviso.
- Barra de prototipo: selector de pantalla, `←/→`, `1/2/3`, URL estable y `&shot=1` ocultándola.
- Contraste AA en todo el texto; etiquetas ≥12px, cuerpo ≥16px y objetivos ≥44px en móvil.
- `prefers-reduced-motion`: sin animaciones cuando está activo.

## Límites

No toques `src/` ni `public/`: esto es prototipado y la implementación exige spec aprobada (SDD del repo, ver `AGENTS.md`). El prototipo es desechable.

Para comparar con el sitio actual: `pnpm dev` (`:4322`, base `/cer-molina-ser`) y `python3 -m http.server 4400 --directory prototypes`.
