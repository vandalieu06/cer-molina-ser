import { z } from "astro/zod";

import {
  publicCatsFileSchema,
  publicMetaSchema,
  publicPostsFileSchema,
  publicResourcesFileSchema,
  publicTeamFileSchema,
  type PublicCat,
  type PublicMeta,
  type PublicPost,
  type PublicResource,
  type PublicTeam,
} from "@lib/public/schemas";
import { sortCats, sortPosts, sortResources, sortTeam } from "@lib/public/select";

const DATA_DIR = "/src/data/public";

// Los JSON se generan con `pnpm sync:public`. No se commitean.
const modules = import.meta.glob("/src/data/public/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

function readJson<T>(name: string, schema: z.ZodType<T>): T {
  const value = modules[`${DATA_DIR}/${name}.json`];

  if (value === undefined) {
    throw new Error(
      `Faltan los datos públicos (${name}.json). Ejecuta pnpm sync:public antes de arrancar o construir.`,
    );
  }

  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const detail = issue ? `${issue.path.join(".")}: ${issue.message}` : "revisa el archivo";
    throw new Error(
      `Los datos públicos de ${name}.json no son válidos (${detail}). Ejecuta pnpm sync:public.`,
    );
  }

  return parsed.data;
}

export const getCats = (): PublicCat[] => sortCats(readJson("cats", publicCatsFileSchema));
export const getPosts = (): PublicPost[] => sortPosts(readJson("posts", publicPostsFileSchema));
export const getTeam = (): PublicTeam[] => sortTeam(readJson("team", publicTeamFileSchema));
export const getResources = (): PublicResource[] =>
  sortResources(readJson("resources", publicResourcesFileSchema));
export const getMeta = (): PublicMeta => readJson("meta", publicMetaSchema);
