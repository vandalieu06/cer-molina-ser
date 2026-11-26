# Dirección aprobada

**Estado:** elegida. El prototipo completo se construye en la dirección B.

- **Fecha de presentación:** 2026-11-11
- **Fecha de elección:** 2026-11-26
- **Dirección elegida:** B · Casa de acogida (`dir-b/`)
- **Frase textual del dueño:** «Ha ganado la B»
- **Alcance aprobado:** cobertura total. Las cuatro plantillas iniciales (portada, listado,
  ficha, cómo adoptar), ya extendidas con nosotros y donaciones, más las secciones que
  faltan del menú: colonias felinas, voluntariado, hazte socio/a, recursos, noticias (con
  ficha de noticia), contacto, gracias y 404. Material real del repositorio; lo que falte
  queda marcado «Pendiente de CER». Nada inventado.
- **Cadencia:** por lotes con revisión del dueño entre lote y lote.

## Opciones presentadas

| Dirección | Shell | Portada | Listado | Ficha | Cómo adoptar | Nosotros | Donaciones |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A · Tablón vivo | `dir-a/index.html` | `?screen=portada` | `?screen=listado` | `?screen=ficha&c=lila` | `?screen=adoptar` | `?screen=nosotros` | `?screen=donaciones` |
| B · Casa de acogida | `dir-b/index.html` | `?screen=portada` | `?screen=listado` | `?screen=ficha&c=wanda` | `?screen=adoptar` | `?screen=nosotros` | `?screen=donaciones` |
| C · Cartel de colonia | `dir-c/index.html` | `?screen=portada` | `?screen=listado` | `?screen=ficha&c=tarzan` | `?screen=adoptar` | `?screen=nosotros` | `?screen=donaciones` |

Selector de entrada: `index.html`. Tarjetas de las seis candidatas: `directions.md`.
Miniaturas: `thumbs.html`. Capturas: `captures/`.

Cada dirección es un shell con cuatro pantallas y una barra flotante (dirección + pantalla,
`←/→`, `1/2/3`, `&shot=1` para ocultar la barra en capturas).

## Regla de cierre

Elección registrada el 2026-11-26. Las pantallas nuevas son iteraciones dentro de la
dirección ya elegida: exentas del gate de tres direcciones (misma dirección, mismo
proyecto). Las direcciones A y C quedan congeladas como histórico de la elección.

Cuando el prototipo completo esté aprobado por CER, se abre la spec SDD en
`specs/<version>/` y se implementa en `src/`. Este prototipo es desechable y no
modifica `src/` ni `public/`.
