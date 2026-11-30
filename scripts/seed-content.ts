#!/usr/bin/env tsx
/**
 * Siembra el Firestore de desarrollo con el contenido real del repositorio.
 *
 *   pnpm seed                 # crea lo que falta, no toca lo existente
 *   pnpm seed --update        # actualiza metadatos de fichas ya sembradas
 *   pnpm seed --limit 5       # solo las 5 primeras (pruebas)
 *   pnpm seed --dry-run       # enseña el plan sin subir ni escribir
 *
 * Gatos: 14 en adopción (prototypes/data/cats.json), 103 adoptados y 1 en
 * memoria, con los nombres derivados de los archivos reales de src/assets.
 * Las imágenes se suben a Cloudinary con public_id determinista, así que
 * repetir el seed no duplica assets.
 */
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { FieldValue } from "firebase-admin/firestore";

import { signUpload } from "../src/lib/cloudinary/sign";
import { getDb } from "../src/lib/firebase/admin";

interface SourceCat {
  slug: string;
  name: string;
  sex: "m" | "h";
  age: string;
  character: string;
  note: string | null;
}

interface SeedCat {
  slug: string;
  name: string;
  status: "available" | "adopted" | "memory";
  sex: "m" | "h" | "";
  age: string;
  character: string;
  note: string;
  alt: string;
  imagePath: string;
  order: number;
}

const ROOT = process.cwd();
const CATS_JSON = join(ROOT, "prototypes/data/cats.json");
const IMAGES = join(ROOT, "src/assets/fichas_gatos");

const ACCENTS: Record<string, string> = {
  ambar: "Ámbar",
  felix: "Félix",
  lia: "Lía",
  lulu: "Lulú",
  principe: "Príncipe",
  tarzan: "Tarzán",
};

// Mismo criterio que src/pages/adopciones/gatos.astro: "greta-2" -> "Greta (2)".
function prettyName(filename: string): string {
  const base = filename.replace(/\.webp$/i, "");
  const duplicate = base.match(/^(.*)-(\d+)$/);
  const slug = duplicate ? duplicate[1] : base;
  const name = ACCENTS[slug] ?? slug.charAt(0).toUpperCase() + slug.slice(1);
  return duplicate ? `${name} (${duplicate[2]})` : name;
}

function imageFiles(folder: string): string[] {
  return readdirSync(join(IMAGES, folder))
    .filter((file) => file.endsWith(".webp"))
    .sort((a, b) => a.localeCompare(b, "es"));
}

function buildPlan(): SeedCat[] {
  const source = JSON.parse(readFileSync(CATS_JSON, "utf8")) as { cats: SourceCat[] };
  const usedSlugs = new Set<string>();

  // "noa" existe en adopción y en adoptados: el slug público debe ser único.
  function uniqueSlug(slug: string, status: SeedCat["status"]): string {
    if (!usedSlugs.has(slug)) {
      usedSlugs.add(slug);
      return slug;
    }

    const suffix = status === "adopted" ? "adoptada" : status === "memory" ? "memoria" : "ficha";
    let candidate = `${slug}-${suffix}`;
    let counter = 2;
    while (usedSlugs.has(candidate)) {
      candidate = `${slug}-${suffix}-${counter}`;
      counter += 1;
    }
    usedSlugs.add(candidate);
    return candidate;
  }

  const available: SeedCat[] = source.cats.map((cat, index) => ({
    slug: uniqueSlug(cat.slug, "available"),
    name: cat.name,
    status: "available",
    sex: cat.sex,
    age: cat.age,
    character: cat.character,
    note: cat.note ?? "",
    alt: `Retrato de ${cat.name}, un gato en adopción`,
    imagePath: join(IMAGES, "en_adopcion", `${cat.slug}.webp`),
    order: index,
  }));

  const adopted: SeedCat[] = imageFiles("adoptados").map((file) => {
    const slug = basename(file, ".webp");
    const name = prettyName(file);
    return {
      slug: uniqueSlug(slug, "adopted"),
      name,
      status: "adopted",
      sex: "",
      age: "",
      character: "",
      note: "",
      alt: `Retrato de ${name}, un gato adoptado`,
      imagePath: join(IMAGES, "adoptados", file),
      order: 0,
    };
  });

  const memory: SeedCat[] = imageFiles("fallecidos_desaparecidos").map((file) => {
    const slug = basename(file, ".webp");
    const name = prettyName(file);
    return {
      slug: uniqueSlug(slug, "memory"),
      name,
      status: "memory",
      sex: "",
      age: "",
      character: "",
      note: "",
      alt: `Retrato de ${name}, un gato en memoria`,
      imagePath: join(IMAGES, "fallecidos_desaparecidos", file),
      order: 0,
    };
  });

  return [...available, ...adopted, ...memory];
}

interface CloudinaryUpload {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
}

async function uploadImage(cat: SeedCat, force: boolean, dryRun: boolean) {
  const publicId = `dev/cer-molina-segura/cats/${cat.slug}`;
  if (dryRun) return null;

  const existing = await getDb().collection("cats").where("slug", "==", cat.slug).limit(1).get();
  const current = existing.docs[0]?.data();
  const currentImage = current?.mainImage as { publicId?: string } | undefined;

  if (!force && currentImage?.publicId === publicId) {
    return currentImage;
  }

  const signed = signUpload("cats", publicId);
  const file = readFileSync(cat.imagePath);
  const body = new FormData();
  body.append("file", new Blob([file], { type: "image/webp" }), `${cat.slug}.webp`);
  body.append("api_key", signed.apiKey);
  body.append("timestamp", String(signed.timestamp));
  body.append("public_id", signed.publicId);
  body.append("signature", signed.signature);

  const response = await fetch(signed.uploadUrl, { method: "POST", body });
  const payload = (await response.json().catch(() => ({}))) as CloudinaryUpload & {
    error?: { message?: string };
  };

  if (!response.ok || !payload.public_id) {
    throw new Error(`Cloudinary rechazó ${cat.slug}: ${payload.error?.message ?? response.status}`);
  }

  return {
    publicId: payload.public_id,
    url: payload.secure_url,
    width: payload.width,
    height: payload.height,
  };
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const update = args.has("--update");
  const force = args.has("--force-upload");
  const dryRun = args.has("--dry-run");
  const limitArg = process.argv.find((arg) => arg.startsWith("--limit="));
  const limit = limitArg ? Number.parseInt(limitArg.split("=")[1] ?? "0", 10) : 0;

  const plan = buildPlan();
  const selected = limit > 0 ? plan.slice(0, limit) : plan;

  console.log(`Plan: ${selected.length} fichas (${plan.length} en total).`);
  const byStatus = selected.reduce<Record<string, number>>((acc, cat) => {
    acc[cat.status] = (acc[cat.status] ?? 0) + 1;
    return acc;
  }, {});
  console.log(
    `  En adopción: ${byStatus.available ?? 0} · Adoptados: ${byStatus.adopted ?? 0} · Memoria: ${byStatus.memory ?? 0}`,
  );

  if (dryRun) {
    for (const cat of selected.slice(0, 10)) {
      console.log(`  ${cat.status.padEnd(9)} ${cat.slug.padEnd(20)} ${cat.name}`);
    }
    console.log("  ... (dry run, no se ha subido ni escrito nada)");
    return;
  }

  const db = getDb();
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const [index, cat] of selected.entries()) {
    const existing = await db.collection("cats").where("slug", "==", cat.slug).limit(1).get();
    const current = existing.docs[0];

    if (current && !update) {
      skipped += 1;
      if ((index + 1) % 20 === 0) console.log(`  ${index + 1}/${selected.length} procesadas`);
      continue;
    }

    const image = await uploadImage(cat, force, dryRun);
    const payload = {
      name: cat.name,
      slug: cat.slug,
      status: cat.status,
      sex: cat.sex,
      age: cat.age,
      color: "",
      character: cat.character,
      note: cat.note,
      description: "",
      mainImage: image,
      gallery: [],
      alt: cat.alt,
      featured: false,
      order: cat.order,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (current) {
      await current.ref.set(
        {
          ...payload,
          archived: current.get("archived") === true,
          published: current.get("published") !== false,
        },
        { merge: true },
      );
      updated += 1;
    } else {
      await db.collection("cats").add({
        ...payload,
        archived: false,
        published: true,
        createdAt: FieldValue.serverTimestamp(),
      });
      created += 1;
    }

    if ((index + 1) % 10 === 0 || index + 1 === selected.length) {
      console.log(`  ${index + 1}/${selected.length} procesadas`);
    }
  }

  const total = await db.collection("cats").count().get();
  console.log(
    `\nSeed terminado. Creadas: ${created}, actualizadas: ${updated}, omitidas: ${skipped}. Total en Firestore: ${total.data().count}.`,
  );
}

main().catch((error) => {
  console.error("\nEl seed ha fallado.");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
