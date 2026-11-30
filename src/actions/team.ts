import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { FieldValue } from "firebase-admin/firestore";

import { requireActorAction, requireAdminAction } from "./guard";
import { recordAudit } from "@lib/admin/audit";
import { teamSchema, imageRefSchema, type TeamInput } from "@lib/content/schemas";
import { getTeamMember, isTeamRoleTaken } from "@lib/content/team";
import { getDb } from "@lib/firebase/admin";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const teamFormInput = z.object({
  name: optionalText,
  role: optionalText,
  bio: optionalText,
  alt: optionalText,
  photo: optionalText,
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

function badRequest(message: string): ActionError {
  return new ActionError({ code: "BAD_REQUEST", message });
}

function parsePhoto(raw: string) {
  if (!raw) return null;
  try {
    return imageRefSchema.parse(JSON.parse(raw));
  } catch {
    throw badRequest("La foto no es válida. Vuelve a subirla.");
  }
}

function buildMember(input: z.infer<typeof teamFormInput>): TeamInput {
  if (!input.role) throw badRequest("El rol es obligatorio.");

  const photo = parsePhoto(input.photo);
  const alt = input.alt.trim();

  if (photo && !alt) {
    throw badRequest("Añade un texto alternativo a la foto.");
  }

  const parsed = teamSchema.safeParse({
    ...input,
    photo,
    alt,
    archived: false,
  });

  if (!parsed.success) {
    throw badRequest(parsed.error.issues[0]?.message ?? "Revisa los campos del rol.");
  }

  return parsed.data;
}

async function assertRoleFree(role: string, exceptId?: string): Promise<void> {
  if (await isTeamRoleTaken(role, exceptId)) {
    throw new ActionError({
      code: "CONFLICT",
      message: `Ya existe un rol llamado "${role}".`,
    });
  }
}

export const team = {
  create: defineAction({
    accept: "form",
    input: teamFormInput,
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const data = buildMember(input);
      await assertRoleFree(data.role);

      if (user.role !== "admin") data.published = false;

      const now = FieldValue.serverTimestamp();
      const reference = await getDb()
        .collection("team")
        .add({ ...data, createdAt: now, updatedAt: now });

      await recordAudit({
        action: "create",
        collection: "team",
        docId: reference.id,
        actor: user,
        summary: `Creado el rol «${data.role}».`,
      });

      return { id: reference.id };
    },
  }),

  update: defineAction({
    accept: "form",
    input: teamFormInput.extend({ id: z.string().min(1) }),
    handler: async (input, context) => {
      const user = requireActorAction(context.locals);
      const existing = await getTeamMember(input.id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "El rol ya no existe." });
      }

      const data = buildMember(input);
      await assertRoleFree(data.role, input.id);

      if (user.role !== "admin") data.published = existing.published;

      await getDb()
        .collection("team")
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
        collection: "team",
        docId: input.id,
        actor: user,
        summary: `Actualizado el rol «${data.role}» (${data.published ? "publicado" : "oculto"}).`,
      });

      return { id: input.id };
    },
  }),

  archive: defineAction({
    accept: "form",
    input: z.object({ id: z.string().min(1) }),
    handler: async ({ id }, context) => {
      const user = requireAdminAction(context.locals);
      const existing = await getTeamMember(id);
      if (!existing) {
        throw new ActionError({ code: "NOT_FOUND", message: "El rol ya no existe." });
      }

      await getDb()
        .collection("team")
        .doc(id)
        .set({ archived: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

      await recordAudit({
        action: "archive",
        collection: "team",
        docId: id,
        actor: user,
        summary: `Archivado el rol «${existing.role}».`,
      });

      return { id };
    },
  }),
};
