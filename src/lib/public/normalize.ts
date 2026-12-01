import {
  catSchema,
  postSchema,
  resourceSchema,
  teamSchema,
} from "@lib/content/schemas";
import type {
  PublicCat,
  PublicMeta,
  PublicPost,
  PublicResource,
  PublicTeam,
} from "@lib/public/schemas";

type RawDoc = Record<string, unknown>;

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function toPublicCat(_id: string, data: RawDoc): PublicCat {
  const parsed = catSchema.parse({
    name: data.name ?? "",
    slug: data.slug ?? "",
    status: data.status ?? "available",
    sex: data.sex ?? "",
    age: data.age ?? "",
    color: data.color ?? "",
    character: data.character ?? "",
    note: data.note ?? "",
    description: data.description ?? "",
    mainImage: data.mainImage ?? null,
    gallery: Array.isArray(data.gallery) ? data.gallery : [],
    alt: data.alt ?? "",
    featured: data.featured === true,
    published: data.published === true,
    order: typeof data.order === "number" ? data.order : 0,
    archived: data.archived === true,
  });

  return {
    name: parsed.name,
    slug: parsed.slug,
    status: parsed.status,
    sex: parsed.sex,
    age: parsed.age,
    color: parsed.color,
    character: parsed.character,
    note: parsed.note,
    description: parsed.description,
    mainImage: parsed.mainImage,
    gallery: parsed.gallery,
    alt: parsed.alt,
    featured: parsed.featured,
    order: parsed.order,
  };
}

export function toPublicPost(_id: string, data: RawDoc): PublicPost {
  const parsed = postSchema.parse({
    title: data.title ?? "",
    slug: data.slug ?? "",
    excerpt: data.excerpt ?? "",
    tag: data.tag ?? "Campaña",
    date: data.date ?? "",
    content: data.content ?? "",
    cover: data.cover ?? null,
    coverAlt: data.coverAlt ?? "",
    published: data.published === true,
    authorUid: data.authorUid ?? "",
    authorName: data.authorName ?? "",
    archived: data.archived === true,
  });

  return {
    slug: parsed.slug,
    title: parsed.title,
    excerpt: parsed.excerpt,
    tag: parsed.tag,
    date: parsed.date,
    content: parsed.content,
    cover: parsed.cover,
    coverAlt: parsed.coverAlt,
  };
}

export function toPublicTeam(_id: string, data: RawDoc): PublicTeam {
  const parsed = teamSchema.parse({
    name: data.name ?? "",
    role: data.role ?? "",
    bio: data.bio ?? "",
    photo: data.photo ?? null,
    alt: data.alt ?? "",
    published: data.published !== false,
    order: typeof data.order === "number" ? data.order : 0,
    archived: data.archived === true,
  });

  return {
    role: parsed.role,
    name: parsed.name,
    bio: parsed.bio,
    photo: parsed.photo,
    alt: parsed.alt,
    order: parsed.order,
  };
}

/**
 * Devuelve `null` si el recurso no se puede publicar. En desarrollo, si se
 * pasa `placeholderUrl`, los recursos sin URL válida se rellenan con el PDF de
 * ejemplo y se marcan como placeholder.
 */
export function toPublicResource(
  _id: string,
  data: RawDoc,
  placeholderUrl?: string,
): PublicResource | null {
  const parsed = resourceSchema.parse({
    section: data.section ?? "recursos",
    title: data.title ?? "",
    description: data.description ?? "",
    url: data.url ?? "",
    icon: data.icon ?? "document",
    active: data.active === true,
    order: typeof data.order === "number" ? data.order : 0,
    archived: data.archived === true,
  });

  const realUrl = parsed.url.trim();
  if (isHttpUrl(realUrl)) {
    return {
      section: parsed.section,
      title: parsed.title,
      description: parsed.description,
      url: realUrl,
      icon: parsed.icon,
      order: parsed.order,
      placeholder: false,
    };
  }

  if (placeholderUrl && isHttpUrl(placeholderUrl)) {
    return {
      section: parsed.section,
      title: parsed.title,
      description: parsed.description,
      url: placeholderUrl,
      icon: parsed.icon,
      order: parsed.order,
      placeholder: true,
    };
  }

  return null;
}

export interface PublicCounts {
  cats: { public: number; discarded: number };
  posts: { public: number; discarded: number };
  team: { public: number; discarded: number };
  resources: { public: number; discarded: number };
}

export function toPublicMeta(input: {
  projectId: string;
  generatedAt: string;
  counts: PublicCounts;
  placeholders: number;
}): PublicMeta {
  return {
    schemaVersion: 1,
    generatedAt: input.generatedAt,
    projectId: input.projectId,
    counts: input.counts,
    placeholders: input.placeholders,
  };
}

export function assertUniqueSlugs(
  items: { id: string; slug: string }[],
  label: string,
): void {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];

  for (const item of items) {
    const previous = seen.get(item.slug);
    if (previous) duplicates.push(`${item.slug} (${previous} y ${item.id})`);
    else seen.set(item.slug, item.id);
  }

  if (duplicates.length > 0) {
    throw new Error(`Slugs duplicados en ${label}: ${duplicates.join(", ")}`);
  }
}
