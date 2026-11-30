import { describe, expect, it } from "vitest";

import { isValidSlug, slugify } from "../src/lib/content/slug";

describe("slugify", () => {
  it("pasa a minúsculas y quita acentos", () => {
    expect(slugify("Campaña de Invierno")).toBe("campana-de-invierno");
    expect(slugify("Príncipe")).toBe("principe");
    expect(slugify("Ámbar y Lía")).toBe("ambar-y-lia");
  });

  it("convierte espacios y símbolos en guiones simples", () => {
    expect(slugify("  Greta   (2) ")).toBe("greta-2");
    expect(slugify("Casa de acogida / Molina")).toBe("casa-de-acogida-molina");
    expect(slugify("--Ya---con-guiones--")).toBe("ya-con-guiones");
  });

  it("recorta a 80 caracteres", () => {
    expect(slugify("a".repeat(120)).length).toBe(80);
  });
});

describe("isValidSlug", () => {
  it("acepta slugs normalizados", () => {
    expect(isValidSlug("blas")).toBe(true);
    expect(isValidSlug("greta-2")).toBe(true);
    expect(isValidSlug("campana-invierno-2025")).toBe(true);
  });

  it("rechaza mayúsculas, acentos, espacios y guiones sueltos", () => {
    expect(isValidSlug("Greta")).toBe(false);
    expect(isValidSlug("campaña")).toBe(false);
    expect(isValidSlug("con espacio")).toBe(false);
    expect(isValidSlug("-delante")).toBe(false);
    expect(isValidSlug("detras-")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
});
