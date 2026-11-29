# Arquitectura Técnica: Web y Mini Backoffice para Refugio de Gatos

Este documento resume el stack tecnológico, los paquetes necesarios, el flujo de funcionamiento y las restricciones a considerar para el proyecto del refugio de gatos (sin fines de lucro, 100% gratuito y sin requerir tarjeta de crédito).

---

## 1. Resumen del Stack Tecnológico

| Capa | Tecnología | Plan / Costo | Rol en el proyecto |
| :--- | :--- | :--- | :--- |
| **Framework Web** | **Astro** (Modo Híbrido) | Open Source (Gratis) | 90% páginas estáticas (públicas) + 10% páginas dinámicas SSR (backoffice). |
| **Despliegue / SSR** | **Vercel** | Plan Hobby (Gratis, sin tarjeta) | Sirve el contenido estático en CDN y ejecuta el entorno Node.js para el backoffice. |
| **Base de Datos** | **Cloud Firestore** | Plan Spark (Gratis, sin tarjeta) | Almacena las fichas de los gatos en adopción y los artículos del blog. |
| **Autenticación** | **Firebase Auth** | Plan Spark (Gratis, sin tarjeta) | Gestiona el inicio de sesión de los administradores del refugio. |
| **Imágenes / Media** | **Cloudinary** | Plan Free (Gratis, sin tarjeta) | Alojamiento, compresión y entrega optimizada de fotos de gatos y blogs. |

---

## 2. Paquetes NPM a Utilizar

Para que esta arquitectura funcione de manera segura separando el navegador (cliente) del servidor (SSR en Vercel), debes instalar los siguientes paquetes:

### A. Firebase (Cliente y Servidor)
* **`firebase` (SDK de Cliente):**
  * **Dónde se usa:** En el navegador (islas de React/Svelte/Vue o scripts cliente).
  * **Para qué sirve:** Únicamente para iniciar sesión (`signInWithEmailAndPassword`) en la pantalla de login y obtener el *ID Token* temporal del administrador.
* **`firebase-admin` (SDK de Servidor):**
  * **Dónde se usa:** Exclusivamente en el servidor de Astro (`src/middleware.ts` y rutas `/api/*`). **Nunca** debe importarse en componentes de cliente.
  * **Para qué sirve:** 
    1. Verificar los tokens de login y crear **Cookies de Sesión HTTP-only** (`createSessionCookie` y `verifySessionCookie`).
    2. Leer y escribir en **Firestore** con privilegios de administrador desde las API routes de Astro (saltándose las restricciones públicas y evitando exponer lógica de escritura en el navegador).

### B. Cloudinary (Gestión de Imágenes)
* **`cloudinary` (SDK de Node.js):**
  * **Dónde se usa:** En una API route de Astro (ej. `src/pages/api/sign-cloudinary.ts`).
  * **Para qué sirve:** Generar una firma criptográfica segura (`api.utils.api_sign_request`) para que el navegador del administrador pueda subir las fotos directamente a Cloudinary sin exponer tu `API_SECRET`.

### C. Adaptador de Astro
* **`@astrojs/vercel`:**
  * **Para qué sirve:** Permite compilar Astro en modo híbrido (`output: 'server'`) para que funcione en las funciones serverless (Node.js) de Vercel.

---

## 3. Flujo de Trabajo y Seguridad

1. **Web Pública (90% Estática):**
   * Las páginas públicas (`/`, `/gatos`, `/blog`) llevan `export const prerender = true;`.
   * Se generan en tiempo de compilación (*build*) consultando Firestore. Cuando un administrador crea o edita un gato, puedes disparar un *Deploy Hook* de Vercel para regenerar la web estática automáticamente.
2. **Acceso al Backoffice (`/admin/*`):**
   * El administrador entra a `/login` e inicia sesión con el SDK cliente de `firebase`.
   * El cliente envía el token a `/api/login`, donde `firebase-admin` crea una **cookie HTTP-only** segura.
   * El **Middleware de Astro** (`src/middleware.ts`) intercepta cualquier visita a `/admin/*`, valida la cookie con `firebase-admin` y bloquea el acceso si no es válida.
3. **Subida de Fotos de Gatos:**
   * Desde el backoffice, el navegador pide una firma a `/api/sign-cloudinary`.
   * Con esa firma temporal, el navegador sube la foto directamente a Cloudinary.
   * Cloudinary devuelve la URL pública optimizada (ej. `https://res.cloudinary.com/.../gato.webp`).
   * El backoffice envía los datos del gato + la URL de Cloudinary a `/api/gatos`, donde `firebase-admin` los guarda en Firestore.

---

## 4. Restricciones y Límites a Tener en Cuenta (Capas Gratuitas)

Para evitar bloqueos inesperados o problemas durante el desarrollo y operación del refugio, ten en cuenta estas limitaciones:

### 1. Restricciones de Vercel (Plan Hobby)
* **Uso no comercial:** El plan gratuito de Vercel está estrictamente limitado a proyectos personales y sin fines de lucro. Al ser un refugio de gatos sin actividad comercial, cumple con los términos, pero no debe incluirse una pasarela de pagos comercial directa ni publicidad monetizada.
* **Tiempo de ejecución (Timeouts):** Las rutas SSR y las API routes tienen un límite de ejecución (generalmente 10 segundos por petición en el plan gratuito). Como subes las imágenes directamente desde el navegador a Cloudinary (y no pasando el archivo pesado por Vercel), nunca alcanzarás este límite.
* **Ancho de banda:** 100 GB/mes. Al servir las imágenes desde Cloudinary, el consumo de ancho de banda en Vercel será mínimo (solo HTML, CSS y JS).

### 2. Restricciones de Firebase (Plan Spark)
* **Lecturas y Escrituras diarias en Firestore:**
  * Máximo **50,000 lecturas** al día.
  * Máximo **20,000 escrituras** al día.
  * Máximo **20,000 borrados** al día.
  * *Nota:* Al hacer la web pública estática (90%), las visitas de los usuarios **consumen 0 lecturas de Firestore**. Solo se consumen lecturas cuando compilas la web o cuando usas el backoffice.
* **Almacenamiento en Firestore:** 1 GB máximo (para texto es prácticamente infinito; miles de fichas de gatos y blogs ocupan apenas unos pocos megabytes).
* **Reglas de Seguridad de Firestore:** Como todas las escrituras las harás desde el servidor usando `firebase-admin`, debes configurar tus reglas de Firestore para **bloquear cualquier escritura directa desde el cliente** (`allow write: if false;`), garantizando que nadie pueda modificar la base de datos desde fuera de tu backoffice protegido.

### 3. Restricciones de Cloudinary (Plan Free)
* **Sistema de Créditos:** Cloudinary otorga **25 créditos mensuales** gratuitos.
  * 1 crédito equivale aproximadamente a: 1 GB de almacenamiento **O** 1 GB de ancho de banda **O** 1,000 transformaciones de imagen.
* **Recomendación clave para no agotar créditos:** 
  * No subas fotos gigantescas de cámara profesional sin comprimir (ej. archivos de 15 MB). Implementa una pequeña compresión en el navegador (redimensionando a máximo `1200px` de ancho antes de subir) o usa parámetros de transformación estándar (`f_auto,q_auto`) para que Cloudinary no genere decenas de variantes distintas de la misma foto y consuma tus créditos de transformación.

### 4. Particularidades Técnicas de Astro + Firebase Admin
* **Formato de la clave privada (`FIREBASE_PRIVATE_KEY`):** Al copiar la clave privada del JSON de *Service Account* de Firebase hacia las variables de entorno de Vercel, los saltos de línea (`\n`) suelen dar problemas. En tu código de inicialización de `firebase-admin`, asegúrate siempre de parsearla así:
  ```javascript
  privateKey: import.meta.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  ```
* **Despliegue de cambios (Rebuilds):** Como la web pública es estática, cuando el refugio publique un nuevo gato en adopción en el backoffice, el cambio no aparecerá en la web pública hasta que Vercel vuelva a compilar el sitio. Puedes automatizar esto creando un **Deploy Hook** en Vercel (una URL secreta) y haciendo un `fetch(VERCEL_DEPLOY_HOOK_URL, { method: 'POST' })` al final de tu API route cada vez que se guarde o edite un gato o un blog.