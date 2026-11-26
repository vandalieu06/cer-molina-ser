# Prototipos de rediseño de interfaz

Estado: **hay tres direcciones nuevas en [`design-demos/`](design-demos/)**. Cada una es un
shell con seis pantallas y una barra de prototipo. Ábrelas con:

```bash
python3 -m http.server 4400 --directory prototypes
# selector: http://localhost:4400/design-demos/index.html
```

## Historial

1. **Direcciones de arte (landing)**: tres one-pagers de scroll largo, sin navegación del
   sitio. Rechazadas: no era lo que se pedía.
2. **Tres shells utilitarios**: tenían las cuatro plantillas y la navegación real, pero
   perdieron el carácter visual del sitio. Rechazadas.
3. **Tres direcciones con Fraunces/Lora**: completas, pero clásicas y formales, y con una
   tipografía que no es la del cliente. Rechazadas.
4. **Ronda actual**: tres direcciones con **Montserrat** (la del sitio), **movimiento vivo
   controlado** y **selector multipantalla**. Sin marcos de dispositivo ni iframes.

La ronda actual se prototipó con **`huashu-design`** (gate de tres direcciones) y
**`prototype`** (selector multipantalla), con una restricción explícita: **cuatro plantillas
más Sobre nosotros y Donaciones por dirección, no una landing**. El detalle está en
`design-demos/README.md`.

## Lo que hay aquí (material para la siguiente sesión)

```
prototypes/
├── data/cats.json          datos reales: nav de 10 apartados, 14 gatos con sexo,
│                            edad, carácter y casos especiales, y cifras (7 machos,
│                            7 hembras, 2 gatitos). Extraídos de las fichas.
├── design-demos/           ÚNICA BASE del prototipo (local y Netlify)
│   ├── index.html          selector de las tres direcciones
│   ├── dir-a|b|c/          cada dirección con 6 pantallas (?screen=)
│   ├── assets/             fotos reales, logo y Montserrat
│   ├── captures/           capturas 390/1440 + refs
│   ├── directions.md, thumbs.html, verification.md, ...
│   ├── netlify.toml, robots.txt, _headers, LEEME.txt
│   └── make-netlify.sh     genera el ZIP de Netlify
└── cer-molina-segura-prototipo-netlify.zip
```

No hay una segunda copia del prototipo: `design-demos/` es la única fuente y el ZIP se
genera con `./make-netlify.sh`. El antiguo `deploy-cer/` se eliminó.

## Cómo abrir los prototipos

```bash
python3 -m http.server 4400 --directory prototypes
```

Selector: `http://localhost:4400/design-demos/index.html`.

Dentro de cada dirección:

```
dir-a/index.html?screen=portada
dir-a/index.html?screen=listado
dir-a/index.html?screen=ficha&c=lila
dir-a/index.html?screen=adoptar
dir-a/index.html?screen=nosotros
dir-a/index.html?screen=donaciones
```

La barra flotante cambia de pantalla y de dirección; `←/→` y `1/2/3` también. `&shot=1`
oculta la barra para capturas. Lo mismo en `dir-b/` y `dir-c/`.

El sitio real (para mirar el estilo que hay que conservar): `pnpm dev` en `:4322`, base
`/cer-molina-ser`.

## Reglas que no se negocian

- **No es una landing.** Seis pantallas: portada, listado de gatos, ficha, cómo adoptar,
  sobre nosotros y donaciones.
- **Selector, no páginas sueltas.** Un shell por dirección con `?screen=` y barra flotante.
- **Sin marcos ni iframes.** El responsive se inspecciona directamente a 390/768/1440.
- **Montserrat es la tipografía del cliente.** Única familia permitida, pesos 400–900.
- **Navegación real en todas**: los 10 apartados del sitio más el pie.
- **Mobile-first**: verificar a 390px antes que a 1440.
- **Conservar el carácter del sitio actual** (crema, granate, dorado, tarjetas redondeadas)
  y a la vez ganar claridad y vida.
- **Nada inventado**: ni personas, ni testimonios, ni cifras. Los huecos de CER, señalados.

Ver `PROMPT.md` para el encargo completo que se pega en la sesión nueva.
