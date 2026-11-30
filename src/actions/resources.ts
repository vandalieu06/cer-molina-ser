import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { FieldValue } from "firebase-admin/firestore";

import { requireActorAction, requireAdminAction } from "./guard";
import { recordAudit } from "@lib/admin/audit";
import {
  RESOURCE_ICONS,
  RESOURCE_SECTIONS,
  resourceSchema,
  type ResourceInput,
} from "@lib/content/schemas";
import { getResource, isHttpUrl } from "@lib/content/resources";
import { getDb } from "@lib/firebase/admin";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const resourceFormInput = z.object({
  section: optionalText,
  title: optionalText,
  description: optionalText,
  url: optionalText,
  icon: optionalText,
  active: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

function badRequest(message: string): ActionError {
  return new ActionError({ code: "BAD_REQUEST", message });
}

function buildResource(input: z.infer<typeof resourceFormInput>): ResourceInput {
  if (!input.title) throw badRequest("El título es obligatorio.");

  if (!(RESOURCE_SECTIONS as readonly string[]).includes(input.section)) {
    throw badRequest("Elige una sección.");
  }

  if (!(RESOURCE_ICONS as readonly string[]).includes(input.icon)) {
    throw badRequest("Elige un icono de la lista.");
  }

  if (input.url && !isHttpUrl(input.url)) {
    throw badRequest("El enlace debe empezar por http:// o https://.");
  }

  const parsed = resourceSchema.safeParse({ ...input, archived: false });
  if (!parsed.success) {
    throw badRequest(parsed.error.issues[0]?.message ?? "Revisa los campos del recurso.");
  }

  return parsed.data;
}

export const resources = {
  create: defineAction({
    accept: "form",
    input: resourceFormInput,
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const data = buildResource(input);

      if (user.role !== "admin") data.active = false;

      const now = FieldValue.serverTimestamp();
      const reference = await getDb()
        .collection("resources")
        .add({ ...data, createdAt: now, updatedAt: now });

      await recordAudit({
        action: "create",
        collection: "resources",
        docId: reference.id,
        actor: user,
        summary: `Creado el recurso «${data.title}» (${data.section}).`,
      });

      return { id: reference.id };
    },
  }),

  update: defineAction({
    accept: "form",
    input: resourceFormInput.extend({ id: z.string().min(1) }),
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const existing = await getResource(input.id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "El recurso ya no existe." });
      }

      const data = buildResource(input);
      if (user.role !== "admin") data.active = existing.active;

      await getDb()
        .collection("resources")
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
        collection: "resources",
        docId: input.id,
        actor: user,
        summary: `Actualizado el recurso «${data.title}» (${data.active ? "activo" : "inactivo"}).`,
      });

      return { id: input.id };
    },
  }),

  archive: defineAction({
    accept: "form",
    input: z.object({ id: z.string().min(1) }),
    handler: async ({ id }, context) => {
      const user = requireAdminAction(context.locals);
      const existing = await getResource(id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "El recurso ya no existe." });
      }

      await getDb()
        .collection("resources")
        .doc(id)
        .set({ archived: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

      await recordAudit({
        action: "archive",
        collection: "resources",
        docId: id,
        actor: user,
        summary: `Archivado el recurso «${existing.title}».`,
      });

      return { id };
    },
  }),
};
