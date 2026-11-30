export type Role = "admin" | "editor";

export interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}

export function isRole(value: unknown): value is Role {
  return value === "admin" || value === "editor";
}
