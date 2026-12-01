# Próximos pasos

Plan detallado de la integración web: [`docs/brief-web-0.3.0.md`](./brief-web-0.3.0.md).

## Estado

La versión **0.2.0** deja el backoffice funcionando en local: login, roles, gatos, noticias,
equipo, recursos y usuarios, con Cloudinary y Firestore de desarrollo. No se ha desplegado y la
web pública no ha cambiado.

## 0.3.0: rediseño B y conexión pública

1. **Rediseño público con la dirección B · Casa de acogida**, usando el prototipo aprobado.
2. **Ficha pública de gato** en `/adopciones/gatos/[slug]`, alimentada por Firestore.
3. **Conectar la web pública a los datos**: galería, blog, equipo y recursos dejan de leerse del
   repositorio y pasan a Firestore. Las páginas siguen siendo estáticas.
4. **Sustituir los tres nombres inventados del equipo** (`Equipo.astro`) por los roles reales y
   las personas que CER confirme. Es la deuda conocida que se arrastra desde 0.1.0.
5. **Caché con tags y revalidación** al publicar contenido.
6. **Hosting definitivo**: Vercel para la web y el admin, con `@astrojs/vercel`. El proyecto dev
   despliega `develop`; producción queda pendiente. GitHub Pages está descartado.
7. **Decidir el futuro de Docker/Dokploy** una vez Vercel esté estable.
8. **Conexión de la caché pública con Cloudinary** (`f_auto`, `q_auto`) y revisión de créditos.

## Deudas y avisos

- El editor de noticias guarda markdown; si CER necesita WYSIWYG puro, la alternativa es Quill 2
  con cambio de modelo y sanitización.
- Los listados del admin leen colecciones completas en memoria. Con más de unos miles de
  documentos habrá que paginar en Firestore.
- El enlace de invitación se muestra una sola vez y se envía a mano. Si el volumen crece, se puede
  integrar un proveedor de correo transaccional.
- Las reglas de Firestore son deny total porque todo pasa por el servidor. Si en el futuro alguna
  lectura va directa al cliente, habrá que escribir reglas específicas.
