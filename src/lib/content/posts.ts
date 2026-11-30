import { postSchema, type PostInput, type PostTag } from "@lib/content/schemas";
import { getDb } from "@lib/firebase/admin";

export interface PostRecord extends PostInput {
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export const POST_TAG_LABELS: Record<PostTag, string> = {
  Campaña: "Campaña",
  Éxito: "Éxito",
  Adopción: "Adopción",
  Legal: "Legal",
  Voluntariado: "Voluntariado",
  Eventos: "Eventos",
};

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate?: () => Date };
    if (typeof candidate.toDate === "function") return candidate.toDate();
  }
  return null;
}

export function mapPost(id: string, data: Record<string, unknown>): PostRecord {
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
    id,
    ...parsed,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

/** Noticias no archivadas, de la más reciente a la más antigua. */
export async function listPosts(): Promise<PostRecord[]> {
  const snapshot = await getDb().collection("posts").get();
  return snapshot.docs
    .map((doc) => mapPost(doc.id, doc.data()))
    .filter((post) => !post.archived)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "es"));
}

export async function getPost(id: string): Promise<PostRecord | null> {
  const snapshot = await getDb().collection("posts").doc(id).get();
  if (!snapshot.exists) return null;
  return mapPost(snapshot.id, snapshot.data() ?? {});
}

export async function isPostSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const snapshot = await getDb().collection("posts").where("slug", "==", slug).limit(2).get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

export interface PostFilters {
  status: "all" | "published" | "drafts";
  query: string;
}

export function filterPosts(posts: PostRecord[], filters: PostFilters): PostRecord[] {
  const query = filters.query.trim().toLowerCase();

  return posts.filter((post) => {
    if (filters.status === "published" && !post.published) return false;
    if (filters.status === "drafts" && post.published) return false;
    if (!query) return true;
    return [post.title, post.slug, post.excerpt, post.tag]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export function formatPostDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}
