#!/usr/bin/env tsx
/**
 * Copia de seguridad del Firestore de desarrollo a un JSON fuera del repo.
 *
 *   pnpm backup
 *   pnpm backup --restore ~/backups/cer-molina-segura/2026-11-30T20-00-00.json --yes
 *
 * El archivo se guarda en ~/backups/cer-molina-segura/ con permisos 600.
 * No se commitea: contiene correos de las cuentas.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { Timestamp } from "firebase-admin/firestore";

import { env } from "../src/lib/env";
import { getDb } from "../src/lib/firebase/admin";

const COLLECTIONS = ["users", "cats", "posts", "team", "resources", "audit"] as const;
const DATE_FIELDS = new Set(["createdAt", "updatedAt", "lastLoginAt", "at"]);

type Json = Record<string, unknown>;

function toJson(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, toJson(item)]),
    );
  }
  return value;
}

function fromJson(value: unknown, key = ""): unknown {
  if (Array.isArray(value)) return value.map((item) => fromJson(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([childKey, item]) => [
        childKey,
        fromJson(item, childKey),
      ]),
    );
  }
  if (typeof value === "string" && DATE_FIELDS.has(key)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return Timestamp.fromDate(date);
  }
  return value;
}

interface Backup {
  version: 1;
  project: string;
  createdAt: string;
  collections: Record<string, Record<string, Json>>;
}

async function backup(): Promise<void> {
  const db = getDb();
  const snapshot = {} as Backup["collections"];

  for (const collection of COLLECTIONS) {
    const docs = await db.collection(collection).get();
    snapshot[collection] = Object.fromEntries(
      docs.docs.map((doc) => [doc.id, toJson(doc.data()) as Json]),
    );
  }

  const payload: Backup = {
    version: 1,
    project: env("FIREBASE_PROJECT_ID"),
    createdAt: new Date().toISOString(),
    collections: snapshot,
  };

  const directory = join(homedir(), "backups", "cer-molina-segura");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = join(directory, `${payload.createdAt.replace(/[:.]/g, "-")}.json`);
  writeFileSync(file, JSON.stringify(payload, null, 2), { mode: 0o600 });

  console.log(`Copia guardada en ${file}`);
  for (const collection of COLLECTIONS) {
    console.log(`  ${collection}: ${Object.keys(snapshot[collection] ?? {}).length}`);
  }
}

async function restore(file: string): Promise<void> {
  const payload = JSON.parse(readFileSync(file, "utf8")) as Backup;
  if (payload.version !== 1 || !payload.collections) {
    throw new Error("El archivo no tiene el formato de copia esperado.");
  }

  const db = getDb();
  for (const collection of COLLECTIONS) {
    const docs = payload.collections[collection] ?? {};
    for (const [id, data] of Object.entries(docs)) {
      await db.collection(collection).doc(id).set(fromJson(data) as Json);
    }
    console.log(`  ${collection}: ${Object.keys(docs).length} restaurados`);
  }

  console.log("Restauración terminada. No se han borrado documentos que no estuvieran en la copia.");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const restoreIndex = args.indexOf("--restore");

  if (restoreIndex >= 0) {
    const file = args[restoreIndex + 1];
    if (!file) throw new Error("Indica el archivo: --restore <ruta.json>");
    if (!args.includes("--yes")) {
      throw new Error("La restauración escribe en Firestore. Repite con --yes para confirmar.");
    }
    await restore(file);
    return;
  }

  await backup();
}

main().catch((error) => {
  console.error("\nLa copia de seguridad ha fallado.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
