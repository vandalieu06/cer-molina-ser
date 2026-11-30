import type { SessionUser } from "@lib/auth/types";
import { isRole } from "@lib/auth/types";
import { getDb } from "@lib/firebase/admin";

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/**
 * Lee users/{uid}, la fuente de verdad del rol, y comprueba que la cuenta siga
 * activa. Sin documento no hay acceso, aunque la cuenta exista en Auth.
 */
export async function resolveSessionUser(uid: string, email: string): Promise<SessionUser | null> {
  const snapshot = await getDb().collection("users").doc(uid).get();
  if (!snapshot.exists) return null;

  const data = snapshot.data() ?? {};
  if (data.active !== true) return null;
  if (!isRole(data.role)) return null;

  return {
    uid,
    email: typeof data.email === "string" && data.email ? data.email : email,
    displayName:
      typeof data.displayName === "string" && data.displayName ? data.displayName : email,
    role: data.role,
  };
}

export function requireUser(locals: App.Locals): SessionUser {
  if (!locals.user) throw new HttpError(401, "Necesitas iniciar sesión.");
  return locals.user;
}

export function requireAdmin(locals: App.Locals): SessionUser {
  const user = requireUser(locals);
  if (user.role !== "admin") {
    throw new HttpError(403, "Esta acción requiere permisos de administración.");
  }
  return user;
}

export function canManageUsers(user: SessionUser | null): boolean {
  return user?.role === "admin";
}
