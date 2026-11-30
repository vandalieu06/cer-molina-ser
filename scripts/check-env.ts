#!/usr/bin/env tsx
/**
 * Diagnóstico del entorno local del backoffice. No imprime ningún secreto.
 *
 *   pnpm env:check
 *
 * Comprueba las variables obligatorias, Firebase Admin (Auth y Firestore),
 * la Web API Key de Firebase y las credenciales de Cloudinary.
 */
import { getAuthAdmin, getDb } from "../src/lib/firebase/admin";
import {
  CLOUDINARY_ENV_KEYS,
  FIREBASE_ENV_KEYS,
  env,
  missingEnv,
  optionalEnv,
} from "../src/lib/env";

const ok = (message: string) => console.log(`  OK   ${message}`);
const fail = (message: string) => console.log(`  FAIL ${message}`);
const info = (message: string) => console.log(`  --   ${message}`);

let failures = 0;

function check(condition: unknown, success: string, failure: string): void {
  if (condition) {
    ok(success);
  } else {
    failures += 1;
    fail(failure);
  }
}

async function checkMissingEnv(): Promise<void> {
  console.log("\nVariables de entorno");
  const missing = missingEnv([...FIREBASE_ENV_KEYS, ...CLOUDINARY_ENV_KEYS]);
  check(
    missing.length === 0,
    "están las 7 variables obligatorias",
    `faltan: ${missing.join(", ")}`,
  );

  const projectId = optionalEnv("FIREBASE_PROJECT_ID");
  check(
    projectId === "cer-molina-de-segura-dev",
    "el proyecto es cer-molina-de-segura-dev",
    `FIREBASE_PROJECT_ID apunta a ${projectId ?? "(vacío)"}, no al proyecto de desarrollo`,
  );

  const prefix = optionalEnv("CLOUDINARY_FOLDER_PREFIX");
  check(
    prefix === "dev" || Boolean(prefix?.startsWith("dev/")),
    `Cloudinary usa el espacio dev (${prefix ?? "sin prefijo"})`,
    `CLOUDINARY_FOLDER_PREFIX es ${prefix ?? "(vacío)"} y debe empezar por dev`,
  );
}

async function checkFirebaseAdmin(): Promise<void> {
  console.log("\nFirebase Admin");

  try {
    const auth = getAuthAdmin();
    const users = await auth.listUsers(1);
    ok(`Auth responde (${users.users.length > 0 ? "hay al menos una cuenta" : "todavía no hay cuentas"})`);
  } catch (error) {
    failures += 1;
    fail(`Auth: ${error instanceof Error ? error.message : String(error)}`);
  }

  try {
    const db = getDb();
    const snapshot = await db.collection("users").limit(5).get();
    ok(`Firestore responde (users: ${snapshot.size} documentos leídos)`);
  } catch (error) {
    failures += 1;
    fail(`Firestore: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function checkWebApiKey(): Promise<void> {
  console.log("\nFirebase Web API Key (login REST)");

  try {
    const key = env("FIREBASE_WEB_API_KEY");
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "healthcheck@example.invalid",
          password: "no-es-una-clave",
          returnSecureToken: true,
        }),
      },
    );
    const body = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const code = body.error?.message ?? "";

    if (code.includes("API key not valid") || code.includes("API_KEY_INVALID")) {
      failures += 1;
      fail("la Web API Key no es válida");
    } else {
      ok(`Identity Toolkit acepta la clave (${code || "respuesta inesperada"})`);
    }
  } catch (error) {
    failures += 1;
    fail(`Identity Toolkit: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function checkCloudinary(): Promise<void> {
  console.log("\nCloudinary");

  try {
    const cloud = env("CLOUDINARY_CLOUD_NAME");
    const apiKey = env("CLOUDINARY_API_KEY");
    const apiSecret = env("CLOUDINARY_API_SECRET");
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/resources/image?max_results=1`,
      { headers: { Authorization: `Basic ${auth}` } },
    );

    if (response.ok) {
      const body = (await response.json().catch(() => ({}))) as {
        resources?: unknown[];
      };
      ok(`credenciales válidas (${body.resources?.length ?? 0} imágenes leídas)`);
    } else {
      failures += 1;
      fail(`la API devolvió ${response.status}. Revisa cloud name, key y secret`);
    }
  } catch (error) {
    failures += 1;
    fail(`Cloudinary: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function main(): Promise<void> {
  console.log("Diagnóstico del entorno del backoffice");

  await checkMissingEnv();
  await checkFirebaseAdmin();
  await checkWebApiKey();
  await checkCloudinary();

  console.log("");
  if (failures === 0) {
    console.log("Todo listo. Puedes ejecutar pnpm dev y entrar en /admin.");
    return;
  }

  console.log(`Hay ${failures} comprobación(es) pendiente(s). Revisa docs/backoffice.md.`);
  info("Los valores nunca se imprimen en este diagnóstico.");
  process.exit(1);
}

main().catch((error) => {
  console.error("\nEl diagnóstico ha fallado:");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
