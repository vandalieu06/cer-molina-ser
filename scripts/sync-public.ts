#!/usr/bin/env tsx
/**
 * Genera el snapshot público desde Firestore para la web estática.
 *
 *   pnpm sync:public             # lee Firestore y escribe src/data/public/
 *   pnpm sync:public --dry-run   # enseña el resumen sin escribir
 *
 * Solo lee cats, posts, team y resources. Nunca users ni audit. Los JSON no
 * se commitean: cada entorno genera los suyos con sus credenciales.
 */
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { env, missingEnv, optionalEnv } from "../src/lib/env";
import { getDb } from "../src/lib/firebase/admin";
import {
  assertUniqueSlugs,
  isHttpUrl,
  toPublicCat,
  toPublicMeta,
  toPublicPost,
  toPublicResource,
  toPublicTeam,
  type PublicCounts,
} from "../src/lib/public/normalize";
import {
  publicCatsFileSchema,
  publicMetaSchema,
  publicPostsFileSchema,
  publicResourcesFileSchema,
  publicTeamFileSchema,
  type PublicResource,
} from "../src/lib/public/schemas";

const SYNC_ENV_KEYS = [
  "FIREBASE_PROJECT_ID",
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
] as const;

const DEFAULT_PLACEHOLDER_URL = "https://pdfobject.com/pdf/sample.pdf";
const OUTPUT_DIR = resolve(process.cwd(), "src/data/public");

interface RawDoc {
  id: string;
  data: Record<string, unknown>;
}

function parseArgs() {
  const args = new Set(process.argv.slice(2));
  if (args.has("--help") || args.has("-h")) {
    console.log("Uso: pnpm sync:public [--dry-run]");
    process.exit(0);
  }
  return { dryRun: args.has("--dry-run") };
}

async function readCollection(name: string): Promise<RawDoc[]> {
  const snapshot = await getDb().collection(name).get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    data: doc.data() as Record<string, unknown>,
  }));
}

function countStatus(cats: { status: string }[]): string {
  const labels: Record<string, string> = {
    available: "en adopción",
    adopted: "adoptados",
    foster: "en acogida",
    memory: "en memoria",
  };
  return Object.entries(
    cats.reduce<Record<string, number>>((acc, cat) => {
      acc[cat.status] = (acc[cat.status] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([status, count]) => `${count} ${labels[status] ?? status}`)
    .join(", ");
}

async function main() {
  const { dryRun } = parseArgs();
  const missing = missingEnv(SYNC_ENV_KEYS);

  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno: ${missing.join(", ")}. Rellena .env a partir de .env.example.`,
    );
  }

  const placeholdersEnabled = optionalEnv("PUBLIC_RESOURCE_PLACEHOLDERS") === "1";
  const placeholderUrl =
    optionalEnv("RESOURCE_PLACEHOLDER_URL")?.trim() || DEFAULT_PLACEHOLDER_URL;

  if (placeholdersEnabled && !isHttpUrl(placeholderUrl)) {
    throw new Error("RESOURCE_PLACEHOLDER_URL debe ser una URL http o https.");
  }

  const [rawCats, rawPosts, rawTeam, rawResources] = await Promise.all([
    readCollection("cats"),
    readCollection("posts"),
    readCollection("team"),
    readCollection("resources"),
  ]);

  const publicCatsWithId = rawCats
    .filter(({ data }) => data.published === true && data.archived !== true)
    .map(({ id, data }) => ({ id, cat: toPublicCat(id, data) }));
  assertUniqueSlugs(
    publicCatsWithId.map(({ id, cat }) => ({ id, slug: cat.slug })),
    "gatos",
  );
  const publicCats = publicCatsWithId.map(({ cat }) => cat);

  const publicPostsWithId = rawPosts
    .filter(({ data }) => data.published === true && data.archived !== true)
    .map(({ id, data }) => ({ id, post: toPublicPost(id, data) }));
  assertUniqueSlugs(
    publicPostsWithId.map(({ id, post }) => ({ id, slug: post.slug })),
    "noticias",
  );
  const publicPosts = publicPostsWithId.map(({ post }) => post);

  const publicTeam = rawTeam
    .filter(({ data }) => data.published === true && data.archived !== true)
    .map(({ id, data }) => toPublicTeam(id, data));

  const publicResources = rawResources
    .filter(({ data }) => data.archived !== true)
    .map(({ id, data }) => ({
      active: data.active === true,
      resource: toPublicResource(
        id,
        data,
        placeholdersEnabled ? placeholderUrl : undefined,
      ),
    }))
    .filter((entry) => entry.resource !== null && (entry.active || entry.resource.placeholder))
    .map((entry) => entry.resource as PublicResource);

  const counts: PublicCounts = {
    cats: { public: publicCats.length, discarded: rawCats.length - publicCats.length },
    posts: { public: publicPosts.length, discarded: rawPosts.length - publicPosts.length },
    team: { public: publicTeam.length, discarded: rawTeam.length - publicTeam.length },
    resources: {
      public: publicResources.length,
      discarded: rawResources.length - publicResources.length,
    },
  };

  const meta = toPublicMeta({
    projectId: env("FIREBASE_PROJECT_ID"),
    generatedAt: new Date().toISOString(),
    counts,
    placeholders: publicResources.filter((resource) => resource.placeholder).length,
  });

  // Falla antes de escribir si algo no encaja con los esquemas públicos.
  publicCatsFileSchema.parse(publicCats);
  publicPostsFileSchema.parse(publicPosts);
  publicTeamFileSchema.parse(publicTeam);
  publicResourcesFileSchema.parse(publicResources);
  publicMetaSchema.parse(meta);

  console.log(`[sync:public] proyecto=${meta.projectId}`);
  console.log(
    `[sync:public] gatos=${publicCats.length} (${countStatus(publicCats)}) descartados=${counts.cats.discarded}`,
  );
  console.log(
    `[sync:public] noticias=${publicPosts.length} equipo=${publicTeam.length} recursos=${publicResources.length} placeholders=${meta.placeholders}`,
  );

  if (dryRun) {
    console.log("[sync:public] dry-run: no se ha escrito nada.");
    return;
  }

  const tempDir = `${OUTPUT_DIR}.tmp`;
  rmSync(tempDir, { recursive: true, force: true });
  mkdirSync(tempDir, { recursive: true });

  const files: [string, unknown][] = [
    ["cats.json", publicCats],
    ["posts.json", publicPosts],
    ["team.json", publicTeam],
    ["resources.json", publicResources],
    ["meta.json", meta],
  ];

  for (const [name, value] of files) {
    writeFileSync(join(tempDir, name), `${JSON.stringify(value, null, 2)}\n`, "utf8");
  }

  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  renameSync(tempDir, OUTPUT_DIR);
  console.log(`[sync:public] escrito en ${OUTPUT_DIR}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(
      `[sync:public] ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  });
