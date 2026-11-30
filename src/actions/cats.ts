import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { FieldValue } from "firebase-admin/firestore";

import { recordAudit } from "@lib/admin/audit";
import { requireActorAction, requireAdminAction } from "./guard";
import { getCat, isSlugTaken } from "@lib/content/cats";
import {
  catSchema,
  galleryImageSchema,
  imageRefSchema,
  type CatInput,
} from "@lib/content/schemas";
import { isValidSlug, slugify } from "@lib/content/slug";
import { getDb } from "@lib/firebase/admin";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const catFormInput = z.object({
  name: optionalText,
  slug: optionalText,
  status: z.preprocess(
    (value) => value ?? "available",
    z.enum(["available", "adopted", "foster", "memory"]),
  ),
  sex: z.preprocess((value) => value ?? "", z.enum(["m", "h", ""])),
  age: optionalText,
  color: optionalText,
  character: optionalText,
  note: optionalText,
  description: optionalText,
  alt: optionalText,
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
  mainImage: optionalText,
  gallery: optionalText,
});

function badRequest(message: string): ActionError {
  return new ActionError({ code: "BAD_REQUEST", message });
}

function parseMainImage(raw: string) {
  if (!raw) return null;
  try {
    return imageRefSchema.parse(JSON.parse(raw));
  } catch {
    throw badRequest("La foto principal no es válida. Vuelve a subirla.");
  }
}

function parseGallery(raw: string) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("no es una lista");
    return z.array(galleryImageSchema).max(4).parse(parsed);
  } catch {
    throw badRequest("La galería no es válida. Vuelve a subir las fotos.");
  }
}

async function buildCat(input: z.infer<typeof catFormInput>): Promise<CatInput> {
  if (!input.name) {
    throw badRequest("El nombre es obligatorio.");
  }

  const mainImage = parseMainImage(input.mainImage);
  const gallery = parseGallery(input.gallery);
  const alt = input.alt.trim();

  if (mainImage && !alt) {
    throw badRequest("Añade un texto alternativo a la foto principal.");
  }

  const slug = input.slug.trim() || slugify(input.name);
  if (!isValidSlug(slug)) {
    throw badRequest("El slug solo admite minúsculas, números y guiones.");
  }

  const parsed = catSchema.safeParse({
    ...input,
    slug,
    mainImage,
    gallery,
    alt,
    archived: false,
  });

  if (!parsed.success) {
    throw badRequest(parsed.error.issues[0]?.message ?? "Revisa los campos de la ficha.");
  }

  return parsed.data;
}

async function assertSlugFree(slug: string, exceptId?: string): Promise<void> {
  if (await isSlugTaken(slug, exceptId)) {
    throw new ActionError({
      code: "CONFLICT",
      message: `Ya existe una ficha con el slug "${slug}".`,
    });
  }
}

export const cats = {
  create: defineAction({
    accept: "form",
    input: catFormInput,
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const data = await buildCat(input);
      await assertSlugFree(data.slug);

      if (user.role !== "admin") {
        data.published = false;
        data.featured = false;
      }

      const now = FieldValue.serverTimestamp();
      const reference = await getDb()
        .collection("cats")
        .add({ ...data, createdAt: now, updatedAt: now });

      await recordAudit({
        action: "create",
        collection: "cats",
        docId: reference.id,
        actor: user,
        summary: `Creada la ficha de ${data.name} (${data.status}).`,
      });

      return { id: reference.id };
    },
  }),

  update: defineAction({
    accept: "form",
    input: catFormInput.extend({ id: z.string().min(1) }),
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const existing = await getCat(input.id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "La ficha ya no existe." });
      }

      const data = await buildCat(input);
      await assertSlugFree(data.slug, input.id);

      if (user.role !== "admin") {
        data.published = existing.published;
        data.featured = existing.featured;
      }

      await getDb()
        .collection("cats")
        .doc(input.id)
        .set(
          {
            ...data,
            archived: existing.archived,
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );

      await recordAudit({
        action: "update",
        collection: "cats",
        docId: input.id,
        actor: user,
        summary: `Actualizada la ficha de ${data.name} (${data.published ? "publicada" : "oculta"}).`,
      });

      return { id: input.id };
    },
  }),

  archive: defineAction({
    accept: "form",
    input: z.object({ id: z.string().min(1) }),
    handler: async ({ id }, context) => {
      const user = requireAdminAction(context.locals);
      const existing = await getCat(id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "La ficha ya no existe." });
      }

      await getDb()
        .collection("cats")
        .doc(id)
        .set(
          { archived: true, updatedAt: FieldValue.serverTimestamp() },
          { merge: true },
        );

      await recordAudit({
        action: "archive",
        collection: "cats",
        docId: id,
        actor: user,
        summary: `Archivada la ficha de ${existing.name}.`,
      });

      return { id };
    },
  }),
};
