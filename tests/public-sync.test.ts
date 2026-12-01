import { describe, expect, it } from "vitest";

import {
  assertUniqueSlugs,
  isHttpUrl,
  toPublicCat,
  toPublicMeta,
  toPublicPost,
  toPublicResource,
  toPublicTeam,
} from "../src/lib/public/normalize";

const image = {
  publicId: "dev/cer-molina-segura/cats/blas",
  url: "https://res.cloudinary.com/demo/image/upload/v1/dev/cer-molina-segura/cats/blas.webp",
  width: 1000,
  height: 990,
};

const rawCat = {
  name: "Blas",
  slug: "blas",
  status: "available",
  sex: "m",
  age: "1 año",
  character: "Sociable",
  note: "",
  description: "",
  mainImage: image,
  gallery: [],
  alt: "Retrato de Blas",
  featured: false,
  order: 0,
  published: true,
  archived: false,
  createdAt: "secreto",
  email: "persona@example.com",
};

describe("normalización pública", () => {
  it("deja el gato solo con campos públicos", () => {
    const cat = toPublicCat("id", rawCat);

    expect(cat).toMatchObject({ name: "Blas", slug: "blas", status: "available" });
    expect(cat).not.toHaveProperty("published");
    expect(cat).not.toHaveProperty("archived");
    expect(cat).not.toHaveProperty("email");
    expect(cat).not.toHaveProperty("createdAt");
  });

  it("deja la noticia sin autor ni marcas de visibilidad", () => {
    const post = toPublicPost("id", {
      title: "Noticia",
      slug: "noticia",
      excerpt: "Resumen",
      tag: "Campaña",
      date: "2025-12-24",
      content: "## Hola",
      cover: null,
      coverAlt: "",
      published: true,
      archived: false,
      authorUid: "uid",
      authorName: "Persona",
    });

    expect(post.slug).toBe("noticia");
    expect(post).not.toHaveProperty("published");
    expect(post).not.toHaveProperty("authorUid");
    expect(post).not.toHaveProperty("authorName");
  });

  it("deja el equipo sin marcas de visibilidad", () => {
    const member = toPublicTeam("id", {
      role: "Desarrollo web",
      name: "Jhonny",
      bio: "",
      photo: null,
      alt: "",
      published: true,
      archived: false,
      order: 0,
    });

    expect(member.role).toBe("Desarrollo web");
    expect(member).not.toHaveProperty("published");
    expect(member).not.toHaveProperty("archived");
  });

  it("publica recursos con URL real", () => {
    const resource = toPublicResource("id", {
      section: "recursos",
      title: "Guía",
      description: "",
      url: "https://example.com/guia.pdf",
      icon: "document",
      active: true,
      archived: false,
      order: 0,
    });

    expect(resource).toMatchObject({
      url: "https://example.com/guia.pdf",
      placeholder: false,
    });
  });

  it("oculta recursos sin URL si no hay placeholder", () => {
    const resource = toPublicResource("id", {
      section: "recursos",
      title: "Guía",
      description: "",
      url: "",
      icon: "document",
      active: false,
      archived: false,
      order: 0,
    });

    expect(resource).toBeNull();
  });

  it("rellena con el PDF de ejemplo en desarrollo", () => {
    const resource = toPublicResource(
      "id",
      {
        section: "voluntariado",
        title: "Guía",
        description: "",
        url: "",
        icon: "document",
        active: false,
        archived: false,
        order: 0,
      },
      "https://pdfobject.com/pdf/sample.pdf",
    );

    expect(resource).toMatchObject({
      url: "https://pdfobject.com/pdf/sample.pdf",
      placeholder: true,
    });
  });

  it("rechaza URLs que no son http o https", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com")).toBe(true);
    expect(isHttpUrl("mailto:hola@example.com")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });

  it("detecta slugs duplicados", () => {
    expect(() =>
      assertUniqueSlugs(
        [
          { id: "a", slug: "noa" },
          { id: "b", slug: "noa" },
        ],
        "gatos",
      ),
    ).toThrow(/noa/);
  });

  it("construye el meta con contadores", () => {
    const meta = toPublicMeta({
      projectId: "cer-molina-de-segura-dev",
      generatedAt: "2026-12-01T00:00:00.000Z",
      counts: {
        cats: { public: 118, discarded: 0 },
        posts: { public: 4, discarded: 0 },
        team: { public: 1, discarded: 0 },
        resources: { public: 7, discarded: 0 },
      },
      placeholders: 7,
    });

    expect(meta.schemaVersion).toBe(1);
    expect(meta.counts.cats.public).toBe(118);
    expect(meta.placeholders).toBe(7);
  });
});
