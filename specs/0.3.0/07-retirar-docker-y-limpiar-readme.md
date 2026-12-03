---
code: "07"
title: "Retirar Docker y simplificar el README"
project: "cer-molina-ser"
status: completed
version: "0.3.0"
date: 2026-12-03
tags: [spec, sdd, docs, deploy, docker, readme]
affected_files:
  - Dockerfile
  - docker-compose.yml
  - .dockerignore
  - nginx/default.conf
  - README.md
  - AGENTS.md
  - docs/setup-produccion.md
  - docs/next-setps.md
  - docs/brief-web-0.3.0.md
  - specs/0.3.0/00-changelog.md
  - specs/0.3.0/07-retirar-docker-y-limpiar-readme.md
---

# 07 · Retirar Docker y simplificar el README

## Purpose

Dejar el repositorio con un único camino de despliegue —Vercel— y un README breve,
actualizado y sin documentación que ya vive en `docs/` o en `AGENTS.md`.

## Context

La etapa de Dokploy terminó. El proyecto dev `cer-molina-web-dev` despliega la rama `develop`
en Vercel y el proyecto de producción queda pendiente. Sin embargo, siguen en el repo los
artefactos de la etapa Docker:

- `Dockerfile` multi-stage con Node, pnpm y `nginx:alpine`.
- `docker-compose.yml` para Dokploy.
- `.dockerignore`.
- `nginx/default.conf`.

El README mantiene una sección completa de «Despliegue con Docker» y «Dokploy», y el árbol de
estructura incluye esos ficheros. Además, el README se ha quedado atrás respecto a 0.3.0:

- Presenta el proyecto como «sitio web estático», pero el backoffice se renderiza bajo demanda
  en `/admin`.
- Titula el backoffice como «0.2.0», aunque ya está desplegado en el proyecto dev.
- La sección «Stack» entra en detalles de Vite/Rolldown, `tsconfig` y Tailwind que pertenecen a
  `AGENTS.md` o `docs/arquitectura.md`.
- Faltan `pnpm test:watch` y `pnpm images:optimize`.
- `pnpm build` y `pnpm preview` están descritos de forma incompleta.
- «Notas de desarrollo» duplica casi entera la guía de `AGENTS.md`.

También quedan referencias a Docker en documentación activa: `AGENTS.md`,
`docs/setup-produccion.md`, `docs/next-setps.md` y `docs/brief-web-0.3.0.md`.

La spec `specs/0.1.0/06-dockerfile-dokploy.md` se conserva como histórico y esta spec la
sustituye. No se reescriben specs cerradas.

## Proposed change

### 1. Retirada de Docker/Dokploy

Eliminar del repositorio:

- `Dockerfile`
- `docker-compose.yml`
- `.dockerignore`
- `nginx/default.conf` y la carpeta `nginx/`

No se elimina ningún script de `package.json` porque no hay scripts Docker. No cambian
`astro.config.mjs` ni `vercel.json`: el build y el despliegue en Vercel ya son independientes
de esos ficheros.

### 2. README

Reescribir `README.md` con esta estructura:

1. **Cabecera**: qué es CER Molina Segura, web pública + backoffice, contenido en español,
   despliegue en Vercel. Repositorio y URL dev, indicando que está detrás de Deployment
   Protection.
2. **Stack**: tabla simple con Astro 7 + TypeScript, Tailwind CSS 4, Firebase
   (Firestore + Auth), Cloudinary y Vercel. Sin Vite/Rolldown, `tsconfig` ni detalles de
   configuración.
3. **Requisitos**: Node 24 y pnpm 12.
4. **Puesta en marcha**: `pnpm install`, copia de `.env.example`, `pnpm env:check`,
   `pnpm sync:public` y `pnpm dev`.
5. **Comandos**: tabla alineada con `package.json`, incluyendo `pnpm test:watch` y
   `pnpm images:optimize`. `pnpm build` indicará `dist/` y `dist-server/`; `pnpm preview`
   indicará que usa el adaptador de Node. Enlace a `docs/backoffice.md` para el detalle.
6. **Backoffice**: solo lo esencial ( `/admin`, roles administración/editora, Firestore y
   Cloudinary, snapshot público) y enlace a `docs/backoffice.md`.
7. **Despliegue**: Vercel, proyecto dev `cer-molina-web-dev`, rama `develop`, build
   `pnpm sync:public && pnpm build`, botón «Actualizar web» y producción pendiente. Enlace a
   `docs/setup-produccion.md`. Sin Docker ni Dokploy.
8. **Estructura**: árbol corto de `src/`, `scripts/`, `specs/` y `docs/`, sin ficheros Docker.
9. **Documentación**: índice con `docs/arquitectura.md`, `docs/backoffice.md`,
   `docs/setup-produccion.md`, `docs/images.md`, `docs/structure.md`, `AGENTS.md` y `specs/`.
10. **Convenciones**: como máximo tres líneas (usar `getPath()`, editar contenido en el admin,
    seguir el flujo SDD) y enlace a `AGENTS.md`.

Se elimina del README:

- La sección «Despliegue con Docker» y la subsección «Dokploy».
- La tabla de variables de la imagen Docker.
- Las entradas de `Dockerfile`, `docker-compose.yml` y `nginx/` del árbol.
- La sección «Notas de desarrollo» duplicada, sustituida por el resumen de convenciones y el
  enlace a `AGENTS.md`.

### 3. Referencias en documentación activa

- `AGENTS.md`: cambiar «Vercel, local, Docker» por «Vercel y local» en la convención de
  `getPath()`.
- `docs/setup-produccion.md` §7: renombrar «GitHub y Docker» a «GitHub y despliegue», retirar
  la frase que deja Docker como respaldo e indicar que Vercel es el único destino.
- `docs/next-setps.md`: eliminar el punto 7 («Decidir el futuro de Docker/Dokploy») y
  renumerar el punto siguiente.
- `docs/brief-web-0.3.0.md`: cambiar «La base es `/` en local, Vercel y Docker» por «en local y
  Vercel».

### 4. Changelog

Añadir una fila en `specs/0.3.0/00-changelog.md` con fecha `2026-12-03`, spec `07` y el resumen
«Retirada de Docker/Dokploy y README actualizado».

## Technical decision

- **Eliminar los cuatro artefactos, no solo compose y `.dockerignore`.** Mantener el
  `Dockerfile` sin `.dockerignore` dejaría un build residual que metería `node_modules/`,
  `.env` y artefactos locales en el contexto. Si no hay despliegue Docker, no hay razón para
  conservar ninguna pieza.
- **No tocar specs históricas.** `specs/0.1.0/06-dockerfile-dokploy.md` documenta una decisión
  pasada; la nueva spec la sustituye y el changelog deja constancia.
- **README como puerta de entrada, no como manual.** Los detalles de arquitectura, variables,
  roles, seed y backups se quedan en `docs/`; las convenciones de código, en `AGENTS.md`.
- **Sin cambios de código.** Esta spec solo elimina artefactos de despliegue y actualiza
  documentación.

## Affected files

| Acción | Fichero |
| --- | --- |
| Borrar | `Dockerfile` |
| Borrar | `docker-compose.yml` |
| Borrar | `.dockerignore` |
| Borrar | `nginx/default.conf` y `nginx/` |
| Reescribir | `README.md` |
| Editar | `AGENTS.md` |
| Editar | `docs/setup-produccion.md` |
| Editar | `docs/next-setps.md` |
| Editar | `docs/brief-web-0.3.0.md` |
| Editar | `specs/0.3.0/00-changelog.md` |
| Crear | `specs/0.3.0/07-retirar-docker-y-limpiar-readme.md` |

## Tests

- `pnpm test` en verde (no hay tests nuevos; confirma que no se ha roto nada).
- `grep` de `Dockerfile`, `docker-compose`, `Dokploy`, `docker build` y `docker compose`:
  solo deben aparecer en `specs/`; la documentación activa y el README quedan limpios.
- Revisión manual de los enlaces del README a `docs/` y `AGENTS.md`.
- Revisión manual de que los comandos del README coinciden con `package.json`.

## Acceptance criteria

- [x] No existen `Dockerfile`, `docker-compose.yml`, `.dockerignore` ni `nginx/` en la raíz.
- [x] `README.md` no menciona Docker ni Dokploy.
- [x] El README describe la web pública y el backoffice, sin llamar «estático» al proyecto
      completo.
- [x] El stack del README se limita a paquete/stack y versión mayor, sin detalles internos.
- [x] Los comandos del README coinciden con `package.json` e incluyen `test:watch` e
      `images:optimize`.
- [x] El README enlaza a `docs/arquitectura.md`, `docs/backoffice.md`,
      `docs/setup-produccion.md`, `docs/images.md`, `docs/structure.md`, `AGENTS.md` y
      `specs/`.
- [x] `AGENTS.md`, `docs/setup-produccion.md`, `docs/next-setps.md` y
      `docs/brief-web-0.3.0.md` ya no presentan Docker como entorno o respaldo.
- [x] `specs/0.3.0/00-changelog.md` registra la spec 07.
- [x] `pnpm test` pasa.
