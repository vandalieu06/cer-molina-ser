import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { FieldValue } from "firebase-admin/firestore";

import { requireActorAction, requireAdminAction } from "./guard";
import { recordAudit } from "@lib/admin/audit";
import { getPost, isPostSlugTaken } from "@lib/content/posts";
import {
  imageRefSchema,
  postSchema,
  postTagSchema,
  type PostInput,
} from "@lib/content/schemas";
import { isValidSlug, slugify } from "@lib/content/slug";
import { getDb } from "@lib/firebase/admin";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const postFormInput = z.object({
  title: optionalText,
  slug: optionalText,
  excerpt: optionalText,
  tag: optionalText,
  date: optionalText,
  content: optionalText,
  cover: optionalText,
  coverAlt: optionalText,
  published: z.boolean().default(false),
});

function badRequest(message: string): ActionError {
  return new ActionError({ code: "BAD_REQUEST", message });
}

function parseCover(raw: string) {
  if (!raw) return null;
  try {
    return imageRefSchema.parse(JSON.parse(raw));
  } catch {
    throw badRequest("La portada no es válida. Vuelve a subirla.");
  }
}

function buildPost(input: z.infer<typeof postFormInput>): PostInput {
  const tag = postTagSchema.safeParse(input.tag);
  if (!tag.success) {
    throw badRequest("Elige una etiqueta para la noticia.");
  }

  if (!input.title) throw badRequest("El título es obligatorio.");
  if (!input.content) throw badRequest("El contenido es obligatorio.");

  const slug = input.slug || slugify(input.title);
  if (!isValidSlug(slug)) {
    throw badRequest("El slug solo admite minúsculas, números y guiones.");
  }

  const cover = parseCover(input.cover);
  const coverAlt = input.coverAlt.trim();

  if (cover && !coverAlt) {
    throw badRequest("Añade un texto alternativo a la portada.");
  }

  if (input.published) {
    if (!input.date) throw badRequest("Una noticia publicada necesita fecha.");
    if (!cover) throw badRequest("Una noticia publicada necesita portada.");
  }

  const parsed = postSchema.safeParse({
    ...input,
    slug,
    tag: tag.data,
    cover,
    coverAlt,
    archived: false,
  });

  if (!parsed.success) {
    throw badRequest(parsed.error.issues[0]?.message ?? "Revisa los campos de la noticia.");
  }

  return parsed.data;
}

async function assertSlugFree(slug: string, exceptId?: string): Promise<void> {
  if (await isPostSlugTaken(slug, exceptId)) {
    throw new ActionError({
      code: "CONFLICT",
      message: `Ya existe una noticia con el slug "${slug}".`,
    });
  }
}

export const posts = {
  create: defineAction({
    accept: "form",
    input: postFormInput,
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const data = buildPost(input);
      await assertSlugFree(data.slug);

      data.authorUid = user.uid;
      data.authorName = user.displayName;

      if (user.role !== "admin") {
        data.published = false;
      }

      const now = FieldValue.serverTimestamp();
      const reference = await getDb()
        .collection("posts")
        .add({ ...data, createdAt: now, updatedAt: now });

      await recordAudit({
        action: "create",
        collection: "posts",
        docId: reference.id,
        actor: user,
        summary: `Creada la noticia «${data.title}» (${data.published ? "publicada" : "borrador"}).`,
      });

      return { id: reference.id };
    },
  }),

  update: defineAction({
    accept: "form",
    input: postFormInput.extend({ id: z.string().min(1) }),
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const existing = await getPost(input.id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "La noticia ya no existe." });
      }

      const data = buildPost(input);
      await assertSlugFree(data.slug, input.id);

      data.authorUid = existing.authorUid || user.uid;
      data.authorName = existing.authorName || user.displayName;

      if (user.role !== "admin") {
        data.published = existing.published;
      }

      await getDb()
        .collection("posts")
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
        collection: "posts",
        docId: input.id,
        actor: user,
        summary: `Actualizada la noticia «${data.title}» (${data.published ? "publicada" : "borrador"}).`,
      });

      return { id: input.id };
    },
  }),

  archive: defineAction({
    accept: "form",
    input: z.object({ id: z.string().min(1) }),
    handler: async ({ id }, context) => {
      const user = requireAdminAction(context.locals);
      const existing = await getPost(id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "La noticia ya no existe." });
      }

      await getDb()
        .collection("posts")
        .doc(id)
        .set({ archived: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

      await recordAudit({
        action: "archive",
        collection: "posts",
        docId: id,
        actor: user,
        summary: `Archivada la noticia «${existing.title}».`,
      });

      return { id };
    },
  }),
};
