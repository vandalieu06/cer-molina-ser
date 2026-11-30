import { teamSchema, type TeamInput } from "@lib/content/schemas";
import { getDb } from "@lib/firebase/admin";

export interface TeamRecord extends TeamInput {
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type TeamState = "published" | "pending" | "draft" | "archived";

export const TEAM_STATE_LABELS: Record<TeamState, string> = {
  published: "Publicado",
  pending: "Pendiente de CER",
  draft: "Borrador",
  archived: "Archivado",
};

/** Estado derivado: sin nombre es pendiente; sin publicar es borrador. */
export function teamState(member: Pick<TeamRecord, "name" | "published" | "archived">): TeamState {
  if (member.archived) return "archived";
  if (!member.published) return "draft";
  if (!member.name.trim()) return "pending";
  return "published";
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (value && typeof value === "object" && "toDate" in value) {
    const candidate = value as { toDate?: () => Date };
    if (typeof candidate.toDate === "function") return candidate.toDate();
  }
  return null;
}

export function mapTeamMember(id: string, data: Record<string, unknown>): TeamRecord {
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
    id,
    ...parsed,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function listTeam(): Promise<TeamRecord[]> {
  const snapshot = await getDb().collection("team").get();
  return snapshot.docs
    .map((doc) => mapTeamMember(doc.id, doc.data()))
    .filter((member) => !member.archived)
    .sort((a, b) => a.order - b.order || a.role.localeCompare(b.role, "es"));
}

export async function getTeamMember(id: string): Promise<TeamRecord | null> {
  const snapshot = await getDb().collection("team").doc(id).get();
  if (!snapshot.exists) return null;
  return mapTeamMember(snapshot.id, snapshot.data() ?? {});
}

export async function isTeamRoleTaken(role: string, exceptId?: string): Promise<boolean> {
  const snapshot = await getDb().collection("team").where("role", "==", role).limit(2).get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

export interface TeamFilters {
  status: "all" | "named" | "pending";
  query: string;
}

export function filterTeam(members: TeamRecord[], filters: TeamFilters): TeamRecord[] {
  const query = filters.query.trim().toLowerCase();

  return members.filter((member) => {
    if (filters.status === "named" && !member.name.trim()) return false;
    if (filters.status === "pending" && member.name.trim()) return false;
    if (!query) return true;
    return [member.name, member.role, member.bio].join(" ").toLowerCase().includes(query);
  });
}

export function teamDisplayName(member: Pick<TeamRecord, "name">): string {
  return member.name.trim() || "Pendiente de CER";
}
