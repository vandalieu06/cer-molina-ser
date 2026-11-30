import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { FieldValue } from "firebase-admin/firestore";

import { requireAdminAction } from "./guard";
import { recordAudit } from "@lib/admin/audit";
import { getUserDoc, isLastActiveAdmin, listUsers } from "@lib/auth/users";
import { userRoleSchema } from "@lib/content/schemas";
import { getAuthAdmin, getDb } from "@lib/firebase/admin";
import { getPath } from "@utils/paths";

const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value ?? "").trim());

const inviteInput = z.object({
  email: optionalText,
  displayName: optionalText,
  role: optionalText,
});

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function badRequest(message: string): ActionError {
  return new ActionError({ code: "BAD_REQUEST", message });
}

async function requireTarget(uid: string) {
  const target = await getUserDoc(uid);
  if (!target) throw new ActionError({ code: "NOT_FOUND", message: "Esa cuenta ya no existe." });
  return target;
}

async function guardLastAdmin(targetUid: string, action: string): Promise<void> {
  const target = await requireTarget(targetUid);
  const users = await listUsers();
  if (isLastActiveAdmin(target, users)) {
    throw new ActionError({
      code: "CONFLICT",
      message: `No se puede ${action}: es la única cuenta de administración activa.`,
    });
  }
}

export const users = {
  invite: defineAction({
    accept: "form",
    input: inviteInput,
    handler: async (input, context) => {
      const actor = requireAdminAction(context.locals);

      const email = input.email.toLowerCase();
      if (!EMAIL_RE.test(email)) throw badRequest("Escribe un correo válido.");

      const role = userRoleSchema.safeParse(input.role);
      if (!role.success) throw badRequest("Elige un rol válido.");

      if (!input.displayName) throw badRequest("Escribe el nombre visible de la persona.");

      try {
        await getAuthAdmin().getUserByEmail(email);
        throw new ActionError({
          code: "CONFLICT",
          message: "Ya existe una cuenta con ese correo.",
        });
      } catch (error) {
        if (error instanceof ActionError) throw error;
        const code = (error as { code?: string }).code;
        if (code !== "auth/user-not-found") {
          throw new ActionError({
            code: "INTERNAL_SERVER_ERROR",
            message: "No se ha podido comprobar el correo en Firebase Auth.",
          });
        }
      }

      let uid = "";
      try {
        const record = await getAuthAdmin().createUser({
          email,
          displayName: input.displayName,
          emailVerified: false,
          disabled: false,
        });
        uid = record.uid;

        const now = FieldValue.serverTimestamp();
        await getDb().collection("users").doc(uid).set({
          email,
          displayName: input.displayName,
          role: role.data,
          active: true,
          createdAt: now,
          updatedAt: now,
          lastLoginAt: null,
        });

        const resetLink = await getAuthAdmin().generatePasswordResetLink(email, {
          url: `${context.url.origin}${getPath("/admin/login")}`,
        });

        await recordAudit({
          action: "invite",
          collection: "users",
          docId: uid,
          actor,
          summary: `Invitada ${email} con rol ${role.data}.`,
        });

        return { uid, resetLink };
      } catch (error) {
        if (uid) {
          await getAuthAdmin()
            .deleteUser(uid)
            .catch(() => undefined);
        }
        if (error instanceof ActionError) throw error;
        throw new ActionError({
          code: "INTERNAL_SERVER_ERROR",
          message: "No se ha podido crear la invitación.",
        });
      }
    },
  }),

  updateRole: defineAction({
    accept: "form",
    input: z.object({ uid: z.string().min(1), role: z.string().min(1) }),
    handler: async ({ uid, role }, context) => {
      const actor = requireAdminAction(context.locals);

      const parsed = userRoleSchema.safeParse(role);
      if (!parsed.success) throw badRequest("Elige un rol válido.");

      const target = await requireTarget(uid);
      if (target.role === parsed.data) return { uid };

      if (parsed.data === "editor") {
        await guardLastAdmin(uid, "degradar a la última administradora");
      }

      await getDb()
        .collection("users")
        .doc(uid)
        .set({ role: parsed.data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

      await getAuthAdmin()
        .revokeRefreshTokens(uid)
        .catch(() => undefined);

      await recordAudit({
        action: "role",
        collection: "users",
        docId: uid,
        actor,
        summary: `Cambiado el rol de ${target.email} a ${parsed.data}.`,
      });

      return { uid };
    },
  }),

  setActive: defineAction({
    accept: "form",
    input: z.object({ uid: z.string().min(1), active: z.boolean() }),
    handler: async ({ uid, active }, context) => {
      const actor = requireAdminAction(context.locals);
      const target = await requireTarget(uid);

      if (!active) {
        await guardLastAdmin(uid, "desactivar a la última administradora");
      }

      await getDb()
        .collection("users")
        .doc(uid)
        .set({ active, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

      if (!active) {
        await getAuthAdmin()
          .revokeRefreshTokens(uid)
          .catch(() => undefined);
      }

      await recordAudit({
        action: "deactivate",
        collection: "users",
        docId: uid,
        actor,
        summary: `${active ? "Activada" : "Desactivada"} la cuenta ${target.email}.`,
      });

      return { uid, active };
    },
  }),

  revoke: defineAction({
    accept: "form",
    input: z.object({ uid: z.string().min(1) }),
    handler: async ({ uid }, context) => {
      const actor = requireAdminAction(context.locals);
      const target = await requireTarget(uid);

      await getAuthAdmin().revokeRefreshTokens(uid);

      await recordAudit({
        action: "revoke",
        collection: "users",
        docId: uid,
        actor,
        summary: `Revocadas las sesiones de ${target.email}.`,
      });

      return { uid };
    },
  }),
};
