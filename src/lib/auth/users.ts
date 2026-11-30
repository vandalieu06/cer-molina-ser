import { userRoleSchema, type UserRole } from "@lib/content/schemas";
import { getDb } from "@lib/firebase/admin";

export interface UserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
  lastLoginAt: Date | null;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administración",
  editor: "Editora",
};

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate?: () => Date };
    if (typeof candidate.toDate === "function") return candidate.toDate();
  }
  return null;
}

export function mapUser(uid: string, data: Record<string, unknown>): UserRecord {
  const role = userRoleSchema.safeParse(data.role);
  return {
    uid,
    email: typeof data.email === "string" ? data.email : "",
    displayName: typeof data.displayName === "string" ? data.displayName : "",
    role: role.success ? role.data : "editor",
    active: data.active === true,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    lastLoginAt: toDate(data.lastLoginAt),
  };
}

export async function listUsers(): Promise<UserRecord[]> {
  const snapshot = await getDb().collection("users").get();
  return snapshot.docs
    .map((doc) => mapUser(doc.id, doc.data()))
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === "admin" ? -1 : 1;
      return a.email.localeCompare(b.email, "es");
    });
}

export async function getUserDoc(uid: string): Promise<UserRecord | null> {
  const snapshot = await getDb().collection("users").doc(uid).get();
  if (!snapshot.exists) return null;
  return mapUser(snapshot.id, snapshot.data() ?? {});
}

export async function countActiveAdmins(): Promise<number> {
  const users = await listUsers();
  return users.filter((user) => user.role === "admin" && user.active).length;
}

/**
 * El último administrador activo no puede degradarse ni desactivarse.
 */
export function isLastActiveAdmin(target: UserRecord, users: UserRecord[]): boolean {
  if (target.role !== "admin" || !target.active) return false;
  const activeAdmins = users.filter((user) => user.role === "admin" && user.active);
  return activeAdmins.length === 1;
}

export function formatUserDate(value: Date | null): string {
  if (!value) return "Nunca";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}
