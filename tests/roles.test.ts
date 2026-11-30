import { describe, expect, it } from "vitest";

import { canManageUsers, isLastActiveAdmin } from "../src/lib/auth/roles";

const admin = { uid: "a", role: "admin" as const, active: true };
const editor = { uid: "e", role: "editor" as const, active: true };

describe("isLastActiveAdmin", () => {
  it("protege a la única administración activa", () => {
    expect(isLastActiveAdmin(admin, [admin, editor])).toBe(true);
  });

  it("permite degradar cuando hay otra administración activa", () => {
    const second = { uid: "b", role: "admin" as const, active: true };
    expect(isLastActiveAdmin(admin, [admin, second, editor])).toBe(false);
  });

  it("no protege a una administración ya desactivada", () => {
    const inactive = { uid: "a", role: "admin" as const, active: false };
    expect(isLastActiveAdmin(inactive, [inactive, editor])).toBe(false);
  });

  it("no protege a una editora", () => {
    expect(isLastActiveAdmin(editor, [editor])).toBe(false);
  });
});

describe("canManageUsers", () => {
  it("solo administración gestiona usuarios", () => {
    expect(canManageUsers("admin")).toBe(true);
    expect(canManageUsers("editor")).toBe(false);
  });
});
