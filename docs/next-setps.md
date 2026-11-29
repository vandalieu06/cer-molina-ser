# Proximos pasos de esta web

## Backoffice

Para realizar el backoffice se hara uso de firebase auth, firestore y storage

- Auth para el login seguro y simple sin procuparnso mucho de el control de nuestro lado, etso porque no se permitira registrarse sino que se registraran de forma direacta en firebase auth y este se le asiganra el rol de admin.
- Firestore: para tener nuestra bbdd simple y util pata está web simple
- Storage: para guardar las imagens de los gatos, portada de los blogs y la documentación de manera opcional ya que alguno ya esta en drive normal

El Backoffice debera facilitar lo siguiente:
- Poner gatos en adopción para que se reflejen asi en la web y cambair el estado de los ya adoptados
- Crear nuesta entardas de blog
- Poder actaulizar la documenatción mostraada en al repsectiva sección
- Rol de usario:
  - Que un administardo pueda hacer de todo: crear, leer y eliminar
  - Que un usario solo pueda crear y leer

## Base DB Firestore

Información bascia para cuando se implete el mini backoffice en Astro

### Coleciones

Colecciones basicas con los campos minimos que debe tener

- Gato:
  - name
  - color
  - edad
  - url_imagen
  - sexo
- Blogs
  - titulo
  - contenido: texto en formato para renderizar de forma correcta despues en la web
  - portada_img_url
  - feccha publicacion
  - is_published
  - tags: añadir enum
- Recursos/Documentación: coleción simple para documentos
  - titulo
  - descprición
  - url_document
  - is_active
  - icono: enum de iconos, max 10 disponibles
- User:
  - uuid
  - role: admin|user
