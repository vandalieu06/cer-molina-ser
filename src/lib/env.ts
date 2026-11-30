/**
 * Acceso centralizado a variables de entorno del backoffice.
 *
 * En Astro (`dev` y `build`) las variables llegan por `import.meta.env`, pero Vite 8
 * exige acceso estático (`import.meta.env.NAME`), no dinámico. En los scripts de Node
 * (`tsx --env-file=.env`) llegan por `process.env`. `process.env` tiene prioridad para
 * permitir overrides en runtime. Nunca se imprimen valores.
 */

type EnvSource = Record<string, string | undefined>;

/**
 * Mapa estático: Vite sustituye cada acceso en tiempo de compilación. En Node puro
 * (`tsx`) `import.meta.env` no existe y el try devuelve un objeto vacío.
 */
function readBuildEnv(): EnvSource {
  try {
    return {
      FIREBASE_PROJECT_ID: import.meta.env.FIREBASE_PROJECT_ID,
      FIREBASE_CLIENT_EMAIL: import.meta.env.FIREBASE_CLIENT_EMAIL,
      FIREBASE_PRIVATE_KEY: import.meta.env.FIREBASE_PRIVATE_KEY,
      FIREBASE_WEB_API_KEY: import.meta.env.FIREBASE_WEB_API_KEY,
      CLOUDINARY_CLOUD_NAME: import.meta.env.CLOUDINARY_CLOUD_NAME,
      CLOUDINARY_API_KEY: import.meta.env.CLOUDINARY_API_KEY,
      CLOUDINARY_API_SECRET: import.meta.env.CLOUDINARY_API_SECRET,
      CLOUDINARY_FOLDER_PREFIX: import.meta.env.CLOUDINARY_FOLDER_PREFIX,
      ADMIN_INSECURE_COOKIE: import.meta.env.ADMIN_INSECURE_COOKIE,
    };
  } catch {
    return {};
  }
}

const BUILD_ENV = readBuildEnv();

function readEnv(name: string): string | undefined {
  return process.env[name] || BUILD_ENV[name] || undefined;
}

/** Devuelve una variable obligatoria o lanza un error accionable. */
export function env(name: string): string {
  const value = readEnv(name);
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Rellena .env a partir de .env.example y consulta docs/backoffice.md.`,
    );
  }
  return value;
}

/** Devuelve una variable opcional sin lanzar. */
export function optionalEnv(name: string): string | undefined {
  return readEnv(name);
}

/** Lista las variables obligatorias que faltan, sin exponer sus valores. */
export function missingEnv(names: readonly string[]): string[] {
  return names.filter((name) => !readEnv(name));
}

/** La clave privada del service account llega con `\n` escapados en .env. */
export function firebasePrivateKey(): string {
  return env("FIREBASE_PRIVATE_KEY").replace(/\\n/g, "\n");
}

export const FIREBASE_ENV_KEYS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "FIREBASE_WEB_API_KEY",
] as const;

export const CLOUDINARY_ENV_KEYS = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
] as const;
