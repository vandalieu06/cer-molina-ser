# No escogido · archivo histórico de la elección

**Qué es esto.** El 2026-11-26 se presentaron tres direcciones de interfaz para la web
de CER Molina Segura y el dueño eligió la B con la frase «Ha ganado la B» (registro en
`../web/direction-approved.md`). Este directorio guarda las **dos direcciones no
elegidas, congeladas**, y los documentos del proceso de elección. No se toca ni se
extiende: es histórico.

## Contenido

| Elemento | Qué es |
| --- | --- |
| `index.html` | El selector original de las tres direcciones (A/B/C). Sus enlaces a la B apuntan a `../web/`; los de A y C siguen aquí al lado. |
| `directions.md` | Las seis candidatas (tres lógicas × dos) y cómo fue la elección. |
| `thumbs.html` | Miniaturas de las seis candidatas. |
| `dir-a/` | **A · Tablón vivo**: editorial de calle, Montserrat 900, sello y cinta. 6 pantallas, congelada. |
| `dir-c/` | **C · Cartel de colonia**: campaña cívica, bloques granate/dorado y cifras. 6 pantallas, congelada. |
| `captures/` | Capturas 390/1440 de A y C, y `refs/` (referencias visuales de la fase de diseño). |

A y C comparten fotos y fuentes con la elegida a través de `../../web/assets/`
(dos niveles arriba desde sus shells): si esa carpeta se mueve o se borra, este
histórico pierde las imágenes.

## Cómo abrirlo

```bash
python3 -m http.server 4400 --directory prototypes
# selector histórico: http://localhost:4400/no-escogido/index.html
# dirección A:        http://localhost:4400/no-escogido/dir-a/index.html?screen=portada
# dirección C:       http://localhost:4400/no-escogido/dir-c/index.html?screen=portada
```

Las seis pantallas de cada una funcionan con su barra de prototipo (`?screen=`,
`←/→`, `&shot=1`), tal como quedaron el día de la elección.
