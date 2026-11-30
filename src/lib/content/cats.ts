import { catSchema, type CatInput, type CatSex, type CatStatus } from "@lib/content/schemas";
import { getDb } from "@lib/firebase/admin";

export interface CatRecord extends CatInput {
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export const CAT_STATUS_LABELS: Record<CatStatus, string> = {
  available: "En adopción",
  adopted: "Adoptado",
  foster: "En acogida",
  memory: "Memoria",
};

export const CAT_SEX_LABELS: Record<CatSex, string> = {
  m: "Macho",
  h: "Hembra",
  "": "Sin dato",
};

const STATUS_ORDER: CatStatus[] = ["available", "foster", "adopted", "memory"];

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate?: () => Date };
    if (typeof candidate.toDate === "function") return candidate.toDate();
  }
  return null;
}

export function mapCat(id: string, data: Record<string, unknown>): CatRecord {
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
    id,
    ...parsed,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

/** Lee todas las fichas no archivadas y ordena en memoria (volumen pequeño). */
export async function listCats(): Promise<CatRecord[]> {
  const snapshot = await getDb().collection("cats").get();
  return snapshot.docs
    .map((doc) => mapCat(doc.id, doc.data()))
    .filter((cat) => !cat.archived)
    .sort((a, b) => {
      const byStatus = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      if (byStatus !== 0) return byStatus;
      return a.name.localeCompare(b.name, "es");
    });
}

export async function getCat(id: string): Promise<CatRecord | null> {
  const snapshot = await getDb().collection("cats").doc(id).get();
  if (!snapshot.exists) return null;
  return mapCat(snapshot.id, snapshot.data() ?? {});
}

export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const snapshot = await getDb().collection("cats").where("slug", "==", slug).limit(2).get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

export interface CatCounts {
  all: number;
  available: number;
  adopted: number;
  foster: number;
  memory: number;
}

export function countByStatus(cats: CatRecord[]): CatCounts {
  return {
    all: cats.length,
    available: cats.filter((cat) => cat.status === "available").length,
    adopted: cats.filter((cat) => cat.status === "adopted").length,
    foster: cats.filter((cat) => cat.status === "foster").length,
    memory: cats.filter((cat) => cat.status === "memory").length,
  };
}

export interface CatFilters {
  status: CatStatus | "all";
  sex: CatSex | "all";
  query: string;
}

export function filterCats(cats: CatRecord[], filters: CatFilters): CatRecord[] {
  const query = filters.query.trim().toLowerCase();

  return cats.filter((cat) => {
    if (filters.status !== "all" && cat.status !== filters.status) return false;
    if (filters.sex !== "all" && cat.sex !== filters.sex) return false;
    if (!query) return true;
    return [cat.name, cat.slug, cat.character, cat.age]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

export function cloudinaryThumb(url: string, width = 96, height = 96): string {
  return url.replace("/upload/", `/upload/c_fill,w_${width},h_${height},f_auto,q_auto/`);
}

export function cloudinaryPreview(url: string, width = 480, height = 600): string {
  return url.replace("/upload/", `/upload/c_fill,w_${width},h_${height},f_auto,q_auto/`);
}
