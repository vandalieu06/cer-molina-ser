/**
 * Acceso centralizado a variables de entorno del backoffice.
 *
 * Los secretos se leen en tiempo de ejecución, nunca en tiempo de compilación:
 * `process.env` tiene prioridad y, si falta, se lee `.env` desde la raíz del
 * proyecto. Así `dist-server/` no contiene claves y el build de CI no necesita
 * credenciales. En producción (0.3.0) las variables llegarán por `process.env`.
 *
 * Nunca se imprimen valores.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

type EnvSource = Record<string, string | undefined>;

let dotEnv: EnvSource | null = null;

function readDotEnv(): EnvSource {
  if (dotEnv) return dotEnv;

  dotEnv = {};
  for (const file of [".env.local", ".env"]) {
    try {
      Object.assign(dotEnv, parseEnv(readFileSync(resolve(process.cwd(), file), "utf8")));
    } catch {
      // El archivo no existe o no se puede leer: se ignora.
    }
  }

  return dotEnv;
}

function readEnv(name: string): string | undefined {
  return process.env[name] || readDotEnv()[name] || undefined;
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
