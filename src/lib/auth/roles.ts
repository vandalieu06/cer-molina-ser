import type { UserRole } from "@lib/content/schemas";

export interface AdminLike {
  uid: string;
  role: UserRole;
  active: boolean;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administración",
  editor: "Editora",
};

/**
 * El último administrador activo no puede degradarse ni desactivarse.
 * Función pura para poder probarla sin Firestore.
 */
export function isLastActiveAdmin(target: AdminLike, users: AdminLike[]): boolean {
  if (target.role !== "admin" || !target.active) return false;
  return users.filter((user) => user.role === "admin" && user.active).length === 1;
}

export function canManageUsers(role: UserRole): boolean {
  return role === "admin";
}
