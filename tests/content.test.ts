import { describe, expect, it } from "vitest";

import { countByStatus, filterCats, type CatRecord } from "../src/lib/content/cats";
import { filterPosts, type PostRecord } from "../src/lib/content/posts";
import { isHttpUrl, resourceState } from "../src/lib/content/resources";
import { teamState } from "../src/lib/content/team";

function cat(overrides: Partial<CatRecord>): CatRecord {
  return {
    id: "id",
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
    published: true,
    order: 0,
    archived: false,
    createdAt: null,
    updatedAt: null,
    ...overrides,
  };
}

function post(overrides: Partial<PostRecord>): PostRecord {
  return {
    id: "id",
    title: "Noticia",
    slug: "noticia",
    excerpt: "",
    tag: "Campaña",
    date: "2025-12-24",
    content: "Texto",
    cover: null,
    coverAlt: "",
    published: true,
    authorUid: "",
    authorName: "",
    archived: false,
    createdAt: null,
    updatedAt: null,
    ...overrides,
  };
}

describe("agrupaciones de gatos", () => {
  const cats = [
    cat({ id: "1", status: "available" }),
    cat({ id: "2", status: "available" }),
    cat({ id: "3", status: "adopted" }),
    cat({ id: "4", status: "memory" }),
  ];

  it("cuenta por estado", () => {
    expect(countByStatus(cats)).toEqual({
      all: 4,
      available: 2,
      adopted: 1,
      foster: 0,
      memory: 1,
    });
  });

  it("filtra por estado, sexo y búsqueda", () => {
    expect(filterCats(cats, { status: "adopted", sex: "all", query: "" })).toHaveLength(1);
    expect(filterCats(cats, { status: "all", sex: "m", query: "" })).toHaveLength(4);
    expect(
      filterCats([cat({ name: "Lila", slug: "lila" })], {
        status: "all",
        sex: "all",
        query: "lila",
      }),
    ).toHaveLength(1);
    expect(filterCats(cats, { status: "all", sex: "all", query: "zzz" })).toHaveLength(0);
  });
});

describe("estados derivados", () => {
  it("equipo: pendiente sin nombre, borrador sin publicar", () => {
    expect(teamState({ name: "", published: true, archived: false })).toBe("pending");
    expect(teamState({ name: "Ana", published: true, archived: false })).toBe("published");
    expect(teamState({ name: "Ana", published: false, archived: false })).toBe("draft");
  });

  it("recursos: pendiente sin URL, activo o inactivo con URL", () => {
    expect(resourceState({ url: "", active: true, archived: false })).toBe("pending");
    expect(resourceState({ url: "https://example.com", active: true, archived: false })).toBe(
      "active",
    );
    expect(resourceState({ url: "https://example.com", active: false, archived: false })).toBe(
      "inactive",
    );
  });

  it("valida enlaces http y https", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com")).toBe(true);
    expect(isHttpUrl("ftp://example.com")).toBe(false);
    expect(isHttpUrl("example.com")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });
});

describe("filtros de noticias", () => {
  const posts = [
    post({ id: "1", published: true, title: "Campaña" }),
    post({ id: "2", published: false, title: "Borrador legal", tag: "Legal" }),
  ];

  it("separa publicadas y borradores", () => {
    expect(filterPosts(posts, { status: "published", query: "" })).toHaveLength(1);
    expect(filterPosts(posts, { status: "drafts", query: "" })).toHaveLength(1);
    expect(filterPosts(posts, { status: "all", query: "" })).toHaveLength(2);
  });

  it("busca por título y etiqueta", () => {
    expect(filterPosts(posts, { status: "all", query: "legal" })).toHaveLength(1);
    expect(filterPosts(posts, { status: "all", query: "campaña" })).toHaveLength(1);
  });
});
