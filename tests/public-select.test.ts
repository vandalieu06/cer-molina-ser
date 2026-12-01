import { describe, expect, it } from "vitest";

import {
  ageBand,
  catAgeMonths,
  catImageAlt,
  catMetaDescription,
  catPageTitle,
  catStats,
  relatedCats,
  paginate,
  resourcesForSection,
  sortCats,
  teamDisplayName,
} from "../src/lib/public/select";
import type { PublicCat, PublicResource } from "../src/lib/public/schemas";

function cat(overrides: Partial<PublicCat> = {}): PublicCat {
  return {
    name: "Gato",
    slug: "gato",
    status: "available",
    sex: "m",
    age: "",
    color: "",
    character: "",
    note: "",
    description: "",
    mainImage: null,
    gallery: [],
    alt: "",
    featured: false,
    order: 0,
    ...overrides,
  };
}

function resource(overrides: Partial<PublicResource> = {}): PublicResource {
  return {
    section: "recursos",
    title: "Recurso",
    description: "",
    url: "https://example.com/doc.pdf",
    icon: "document",
    order: 0,
    placeholder: false,
    ...overrides,
  };
}

describe("selección pública", () => {
  it("clasifica la edad en gatito, joven y adulto", () => {
    expect(catAgeMonths("2 meses")).toBe(2);
    expect(catAgeMonths("8 meses")).toBe(8);
    expect(catAgeMonths("1 año")).toBe(12);
    expect(catAgeMonths("1 año y medio")).toBe(18);
    expect(catAgeMonths("4 años")).toBe(48);
    expect(catAgeMonths("")).toBeNull();

    expect(ageBand("2 meses")).toBe("gatito");
    expect(ageBand("8 meses")).toBe("joven");
    expect(ageBand("1 año")).toBe("joven");
    expect(ageBand("2 años")).toBe("adulto");
    expect(ageBand("")).toBe("sin-dato");
  });

  it("cuenta machos, hembras y gatitos", () => {
    const cats = [
      cat({ sex: "m", age: "2 meses" }),
      cat({ sex: "h", age: "2 meses" }),
      cat({ sex: "m", age: "4 años" }),
      cat({ sex: "h", age: "1 año" }),
    ];

    expect(catStats(cats)).toEqual({ total: 4, males: 2, females: 2, kittens: 2 });
  });

  it("pagina 103 gatos de 20 en 20", () => {
    const cats = Array.from({ length: 103 }, (_, index) =>
      cat({ slug: `gato-${index}`, name: `Gato ${index}` }),
    );

    const first = paginate(cats, 1);
    const last = paginate(cats, 6);

    expect(first.items).toHaveLength(20);
    expect(first.pages).toBe(6);
    expect(first.hasPrev).toBe(false);
    expect(first.hasNext).toBe(true);
    expect(last.items).toHaveLength(3);
    expect(last.hasPrev).toBe(true);
    expect(last.hasNext).toBe(false);
  });

  it("corrige páginas fuera de rango", () => {
    const items = [1, 2, 3];

    expect(paginate(items, 0, 2).page).toBe(1);
    expect(paginate(items, 99, 2).page).toBe(2);
    expect(paginate([], 1).pages).toBe(1);
  });

  it("ordena por estado, orden y nombre", () => {
    const cats = [
      cat({ slug: "memoria", name: "Ernes", status: "memory" }),
      cat({ slug: "blas", name: "Blas", status: "available", order: 2 }),
      cat({ slug: "lila", name: "Lila", status: "available", order: 1 }),
    ];

    expect(sortCats(cats).map((item) => item.slug)).toEqual(["lila", "blas", "memoria"]);
  });

  it("relaciona gatos del mismo estado y excluye el actual", () => {
    const cats = Array.from({ length: 8 }, (_, index) =>
      cat({ slug: `gato-${index}`, name: `Gato ${index}` }),
    );
    const related = relatedCats(cats, cats[0], 6);

    expect(related).toHaveLength(6);
    expect(related.some((item) => item.slug === "gato-0")).toBe(false);
  });

  it("muestra Pendiente de CER cuando falta el nombre del equipo", () => {
    expect(teamDisplayName({ name: "" })).toBe("Pendiente de CER");
    expect(teamDisplayName({ name: "Jhonny" })).toBe("Jhonny");
  });

  it("filtra recursos por sección y descarta los que no tienen URL", () => {
    const resources = [
      resource({ title: "Recurso real" }),
      resource({ title: "Placeholder", url: "https://pdfobject.com/pdf/sample.pdf", placeholder: true }),
      resource({ title: "Otra sección", section: "voluntariado" }),
      resource({ title: "Sin URL", url: "mailto:hola@example.com" }),
    ];

    expect(resourcesForSection(resources, "recursos").map((item) => item.title)).toEqual([
      "Placeholder",
      "Recurso real",
    ]);
  });

  it("genera título, descripción y alt de ficha", () => {
    const available = cat({ name: "Blas", sex: "m", age: "1 año", character: "Sociable" });
    const adopted = cat({ name: "Luna", status: "adopted" });

    expect(catPageTitle(available)).toContain("Gato en adopción");
    expect(catPageTitle(adopted)).toContain("Adoptado");
    expect(catMetaDescription(available)).toBe("Sociable");
    expect(catMetaDescription(adopted)).toContain("adoptado");
    expect(catImageAlt(available)).toContain("Blas");
  });
});
