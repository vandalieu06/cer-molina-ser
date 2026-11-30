import {
  resourceSchema,
  type ResourceIcon,
  type ResourceInput,
  type ResourceSection,
} from "@lib/content/schemas";
import { getDb } from "@lib/firebase/admin";

export interface ResourceRecord extends ResourceInput {
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export const RESOURCE_SECTION_LABELS: Record<ResourceSection, string> = {
  recursos: "Recursos",
  voluntariado: "Voluntariado",
};

export const RESOURCE_ICON_LABELS: Record<ResourceIcon, string> = {
  book: "Libro o guía",
  document: "Documento",
  legal: "Aviso legal",
  agreement: "Acuerdo",
  protocol: "Protocolo",
  download: "Descarga",
  care: "Cuidados y salud",
};

export type ResourceState = "active" | "inactive" | "pending" | "archived";

/** Sin URL es pendiente; con URL, activo o inactivo. */
export function resourceState(
  resource: Pick<ResourceRecord, "url" | "active" | "archived">,
): ResourceState {
  if (resource.archived) return "archived";
  if (!resource.url.trim()) return "pending";
  return resource.active ? "active" : "inactive";
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate?: () => Date };
    if (typeof candidate.toDate === "function") return candidate.toDate();
  }
  return null;
}

export function mapResource(id: string, data: Record<string, unknown>): ResourceRecord {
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

  return {
    id,
    ...parsed,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function listResources(): Promise<ResourceRecord[]> {
  const snapshot = await getDb().collection("resources").get();
  return snapshot.docs
    .map((doc) => mapResource(doc.id, doc.data()))
    .filter((resource) => !resource.archived)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "es"));
}

export async function getResource(id: string): Promise<ResourceRecord | null> {
  const snapshot = await getDb().collection("resources").doc(id).get();
  if (!snapshot.exists) return null;
  return mapResource(snapshot.id, snapshot.data() ?? {});
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export interface ResourceFilters {
  section: ResourceSection;
  query: string;
}

export function filterResources(
  resources: ResourceRecord[],
  filters: ResourceFilters,
): ResourceRecord[] {
  const query = filters.query.trim().toLowerCase();

  return resources.filter((resource) => {
    if (resource.section !== filters.section) return false;
    if (!query) return true;
    return [resource.title, resource.description, resource.url]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}
