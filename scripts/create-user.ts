#!/usr/bin/env tsx
/**
 * Crea la primera cuenta del backoffice (o una cuenta adicional) en el proyecto
 * de desarrollo: usuario de Firebase Auth + documento users/{uid} con su rol.
 *
 * Uso:
 *   pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role admin
 *   pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role editor --password "MiClaveSegura"
 *
 * Si no se pasa --password se genera una temporal y se imprime una sola vez.
 * No hay registro público: sin documento en users/{uid} no se entra.
 */
import { randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { getAuthAdmin, getDb } from "../src/lib/firebase/admin";
import { isRole, type Role } from "../src/lib/auth/types";

interface Options {
  email: string;
  name: string;
  role: Role;
  password?: string;
}

function usage(message?: string): never {
  if (message) console.error(`\nError: ${message}`);
  console.error(
    [
      "",
      "Uso:",
      '  pnpm user:create --email persona@ejemplo.com --name "Nombre Apellido" --role admin|editor [--password "..."]',
      "",
    ].join("\n"),
  );
  process.exit(1);
}

function parseArgs(argv: string[]): Options {
  const values = new Map<string, string>();

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) continue;
    const [flag, inline] = arg.slice(2).split("=", 2);
    const value = inline ?? argv[index + 1];
    if (!inline) index += 1;
    if (!value || value.startsWith("--")) usage(`falta el valor de --${flag}`);
    values.set(flag, value);
  }

  const email = (values.get("email") ?? "").trim().toLowerCase();
  const name = (values.get("name") ?? "").trim();
  const role = values.get("role") ?? "";
  const password = values.get("password");

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) usage("correo no válido");
  if (!name) usage("falta --name");
  if (!isRole(role)) usage("--role debe ser admin o editor");
  if (password !== undefined && password.length < 8) usage("la contraseña debe tener 8 caracteres o más");

  return { email, name, role, password };
}

function temporaryPassword(): string {
  return randomBytes(15).toString("base64url");
}

/** Guarda la contraseña temporal fuera de Git y sin mostrarla por pantalla. */
function saveTemporaryPassword(password: string): string {
  const directory = join(process.cwd(), ".secrets");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = join(directory, "first-admin.password");
  writeFileSync(file, password, { mode: 0o600 });
  return file;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const password = options.password ?? temporaryPassword();

  let uid: string;
  try {
    const userRecord = await getAuthAdmin().createUser({
      email: options.email,
      password,
      displayName: options.name,
      emailVerified: false,
      disabled: false,
    });
    uid = userRecord.uid;
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (code === "auth/email-already-exists") {
      console.error(`\nYa existe una cuenta de Auth con ${options.email}. No se ha tocado nada.`);
      process.exit(1);
    }
    throw error;
  }

  await getDb()
    .collection("users")
    .doc(uid)
    .set({
      email: options.email,
      displayName: options.name,
      role: options.role,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: null,
    });

  console.log("\nCuenta creada.");
  console.log(`  uid:   ${uid}`);
  console.log(`  correo: ${options.email}`);
  console.log(`  nombre: ${options.name}`);
  console.log(`  rol:    ${options.role}`);

  if (!options.password) {
    const path = saveTemporaryPassword(password);
    console.log(`\nContraseña temporal guardada en ${path}`);
    console.log("Cámbiala al entrar o pide un restablecimiento. Borra el archivo cuando la hayas usado.");
  }

  console.log("\nEntra en http://localhost:4321/cer-molina-ser/admin\n");
}

main().catch((error) => {
  console.error("\nNo se ha podido crear la cuenta.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
