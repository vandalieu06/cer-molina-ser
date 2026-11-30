import { ActionError } from "astro:actions";

import { HttpError, requireAdmin, requireUser } from "@lib/auth/guard";
import type { SessionUser } from "@lib/auth/types";

/** Convierte los errores de guardia en errores de acción que Astro sabe serializar. */
function toActionError(error: unknown): never {
  if (error instanceof HttpError) {
    throw new ActionError({
      code: error.status === 403 ? "FORBIDDEN" : "UNAUTHORIZED",
      message: error.message,
    });
  }
  throw error;
}

export function requireActorAction(locals: App.Locals): SessionUser {
  try {
    return requireUser(locals);
  } catch (error) {
    return toActionError(error);
  }
}

export function requireAdminAction(locals: App.Locals): SessionUser {
  try {
    return requireAdmin(locals);
  } catch (error) {
    return toActionError(error);
  }
}
