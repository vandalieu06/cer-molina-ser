# Changelog de 0.2.0

| Fecha | Spec | Cambio |
| ----- | ---- | ------ |
| 2026-11-29 | 01 | Prototipo del backoffice B aprobado por el usuario |
| 2026-11-29 | 02-08 | Specs propuestas, pendientes de aprobación |
| 2026-11-30 | 02 | Auth por Identity Toolkit, cookie `__session`, middleware, shell B, primer admin y entorno local validado |
| 2026-11-30 | 03 | CRUD de gatos, Cloudinary firmado, seed de 118 fichas reales y vista previa B |
| 2026-11-30 | 04 | CRUD de noticias, EasyMDE con barra B, markdown seguro, portada y seed de las 4 entradas |
| 2026-11-30 | 05 | CRUD de equipo con los 10 roles reales, foto 1:1 y estado pendiente |
| 2026-11-30 | 06 | CRUD de recursos y voluntariado con enlaces externos, iconos y seed de 7 documentos |
| 2026-11-30 | 07 | Usuarios: invitaciones, roles, desactivación, revocación y último admin protegido |
| 2026-11-30 | 08 | Cierre local: Vitest, CI, `docs/backoffice.md`, backups y documentación actualizada |
| 2026-11-30 | 03-04 | Corrección: Cloudinary usa dynamic folders; assets migrados a carpetas reales con `folder` + `public_id` |
| 2026-11-30 | 02-04 | Cambio de permisos: la editora puede publicar/despublicar y activar recursos; archivar y usuarios siguen en administración |

## Cierre de 0.2.0

- Backoffice local completo en `/cer-molina-ser/admin`, con Firebase Auth, Firestore y Cloudinary
  de desarrollo.
- Web pública intacta: mismo diseño, mismos datos, mismo hosting en GitHub Pages.
- Salida separada: `dist/` para la web y `dist-server/` para el admin local.
- 34 tests puros en verde, CI con check, test y build sin secretos.
- 118 gatos, 4 noticias, 10 roles y 7 recursos sembrados desde el repositorio real.
- Nada desplegado fuera de local.

## Deuda para 0.3.0

- Rediseño público con la dirección B · Casa de acogida.
- Ficha pública de gato y conexión de la galería, el blog, el equipo y los recursos a Firestore.
- Caché con tags y revalidación al publicar.
- Hosting definitivo del admin, decisión sobre Vercel, GitHub Pages y Docker/Dokploy.
- Sustitución de los tres nombres inventados del equipo en `src/components/sobre-nosotros/Equipo.astro`.
- Si el volumen crece: paginación en Firestore, correo transaccional para invitaciones y revisión
  de créditos de Cloudinary.
