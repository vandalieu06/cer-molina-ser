import { describe, expect, it } from "vitest";

import {
  catSchema,
  postSchema,
  resourceSchema,
  teamSchema,
  userDocSchema,
} from "../src/lib/content/schemas";

const cover = {
  publicId: "dev/cer-molina-segura/posts/portada",
  url: "https://res.cloudinary.com/demo/image/upload/portada.webp",
  width: 1200,
  height: 800,
};

const validCat = {
  name: "Blas",
  slug: "blas",
  status: "available" as const,
  sex: "m" as const,
  age: "1 año",
  color: "Atigrado",
  character: "Sociable",
  note: "",
  description: "",
  mainImage: null,
  gallery: [],
  alt: "",
  featured: false,
  published: true,
  order: 1,
  archived: false,
};

describe("catSchema", () => {
  it("acepta una ficha válida", () => {
    expect(catSchema.safeParse(validCat).success).toBe(true);
  });

  it("rechaza nombre y slug vacíos", () => {
    expect(catSchema.safeParse({ ...validCat, name: "" }).success).toBe(false);
    expect(catSchema.safeParse({ ...validCat, slug: "" }).success).toBe(false);
    expect(catSchema.safeParse({ ...validCat, slug: "Blas" }).success).toBe(false);
  });

  it("rechaza estados y sexos fuera del enum", () => {
    expect(catSchema.safeParse({ ...validCat, status: "lost" }).success).toBe(false);
    expect(catSchema.safeParse({ ...validCat, sex: "x" }).success).toBe(false);
  });

  it("limita la galería a cuatro fotos", () => {
    const image = {
      publicId: "dev/cer-molina-segura/cats/blas",
      url: cover.url,
      width: 800,
      height: 1000,
      alt: "Blas",
    };
    expect(
      catSchema.safeParse({ ...validCat, gallery: Array(4).fill(image) }).success,
    ).toBe(true);
    expect(
      catSchema.safeParse({ ...validCat, gallery: Array(5).fill(image) }).success,
    ).toBe(false);
  });
});

const validPost = {
  title: "Campaña de invierno",
  slug: "campana-invierno",
  excerpt: "Refugios que salvan vidas.",
  tag: "Campaña" as const,
  date: "2025-12-24",
  content: "Texto de la noticia.",
  cover,
  coverAlt: "Portada de la noticia",
  published: true,
  authorUid: "uid",
  authorName: "CER Molina Segura",
  archived: false,
};

describe("postSchema", () => {
  it("acepta una noticia válida", () => {
    expect(postSchema.safeParse(validPost).success).toBe(true);
  });

  it("rechaza contenido vacío y etiquetas desconocidas", () => {
    expect(postSchema.safeParse({ ...validPost, content: "" }).success).toBe(false);
    expect(postSchema.safeParse({ ...validPost, tag: "Otra" }).success).toBe(false);
  });

  it("exige fecha en formato YYYY-MM-DD", () => {
    expect(postSchema.safeParse({ ...validPost, date: "24/12/2025" }).success).toBe(false);
  });
});

describe("teamSchema", () => {
  it("acepta nombre y foto vacíos", () => {
    expect(
      teamSchema.safeParse({
        name: "",
        role: "Adopciones",
        bio: "",
        photo: null,
        alt: "",
        published: true,
        order: 3,
        archived: false,
      }).success,
    ).toBe(true);
  });

  it("exige el rol", () => {
    expect(
      teamSchema.safeParse({
        name: "",
        role: "",
        bio: "",
        photo: null,
        alt: "",
        published: true,
        order: 0,
        archived: false,
      }).success,
    ).toBe(false);
  });
});

describe("resourceSchema", () => {
  const validResource = {
    section: "recursos" as const,
    title: "Guía de Buenas Prácticas",
    description: "",
    url: "",
    icon: "book" as const,
    active: false,
    order: 0,
    archived: false,
  };

  it("acepta URL vacía y valores del enum", () => {
    expect(resourceSchema.safeParse(validResource).success).toBe(true);
  });

  it("rechaza secciones e iconos fuera de la lista", () => {
    expect(resourceSchema.safeParse({ ...validResource, section: "blog" }).success).toBe(false);
    expect(resourceSchema.safeParse({ ...validResource, icon: "pdf" }).success).toBe(false);
  });
});

describe("userDocSchema", () => {
  it("acepta admin y editor", () => {
    const base = { email: "persona@ejemplo.com", displayName: "Persona", active: true };
    expect(userDocSchema.safeParse({ ...base, role: "admin" }).success).toBe(true);
    expect(userDocSchema.safeParse({ ...base, role: "editor" }).success).toBe(true);
  });

  it("rechaza roles desconocidos", () => {
    expect(
      userDocSchema.safeParse({
        email: "persona@ejemplo.com",
        displayName: "Persona",
        role: "owner",
        active: true,
      }).success,
    ).toBe(false);
  });
});
