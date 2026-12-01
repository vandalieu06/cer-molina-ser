import type {
  PublicCat,
  PublicPost,
  PublicResource,
  PublicTeam,
} from "@lib/public/schemas";
import { isHttpUrl } from "@lib/public/normalize";

const STATUS_ORDER: Record<PublicCat["status"], number> = {
  available: 0,
  foster: 1,
  adopted: 2,
  memory: 3,
};

export const CAT_STATUS_LABELS: Record<PublicCat["status"], string> = {
  available: "En adopción",
  adopted: "Adoptado",
  foster: "En acogida",
  memory: "En memoria",
};

export const CAT_SEX_LABELS: Record<PublicCat["sex"], string> = {
  m: "Macho",
  h: "Hembra",
  "": "Sin dato",
};

export const RESOURCE_SECTION_LABELS: Record<PublicResource["section"], string> = {
  recursos: "Recursos",
  voluntariado: "Voluntariado",
};

export type CatAgeBand = "gatito" | "joven" | "adulto" | "sin-dato";

export const CAT_AGE_LABELS: Record<CatAgeBand, string> = {
  gatito: "Gatito",
  joven: "Joven",
  adulto: "Adulto",
  "sin-dato": "Sin dato",
};

export function sortCats(cats: PublicCat[]): PublicCat[] {
  return [...cats].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (byStatus !== 0) return byStatus;
    const byOrder = a.order - b.order;
    if (byOrder !== 0) return byOrder;
    return a.name.localeCompare(b.name, "es");
  });
}

export function sortPosts(posts: PublicPost[]): PublicPost[] {
  return [...posts].sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "es"),
  );
}

export function sortTeam(team: PublicTeam[]): PublicTeam[] {
  return [...team].sort(
    (a, b) => a.order - b.order || a.role.localeCompare(b.role, "es"),
  );
}

export function sortResources(resources: PublicResource[]): PublicResource[] {
  return [...resources].sort(
    (a, b) => a.order - b.order || a.title.localeCompare(b.title, "es"),
  );
}

export function catsByStatus(cats: PublicCat[], status: PublicCat["status"]): PublicCat[] {
  return sortCats(cats.filter((cat) => cat.status === status));
}

/** Convierte «2 meses», «1 año» o «1 año y medio» en meses. */
export function catAgeMonths(age: string): number | null {
  const text = age.trim().toLowerCase();
  if (!text) return null;
  if (/año y medio/.test(text)) return 18;
  if (/medio año/.test(text)) return 6;

  const match = text.match(/(\d+)\s*(mes|meses|año|años)/);
  if (!match) return null;

  const amount = Number(match[1]);
  return match[2].startsWith("mes") ? amount : amount * 12;
}

export function ageBand(age: string): CatAgeBand {
  const months = catAgeMonths(age);
  if (months === null) return "sin-dato";
  if (months < 6) return "gatito";
  if (months < 24) return "joven";
  return "adulto";
}

export function catStats(cats: PublicCat[]) {
  return {
    total: cats.length,
    males: cats.filter((cat) => cat.sex === "m").length,
    females: cats.filter((cat) => cat.sex === "h").length,
    kittens: cats.filter((cat) => ageBand(cat.age) === "gatito").length,
  };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pages: number;
  perPage: number;
  total: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export function paginate<T>(items: T[], page: number, perPage = 20): Paginated<T> {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pages);
  const start = (current - 1) * perPage;

  return {
    items: items.slice(start, start + perPage),
    page: current,
    pages,
    perPage,
    total,
    hasPrev: current > 1,
    hasNext: current < pages,
  };
}

export function relatedCats(cats: PublicCat[], current: PublicCat, limit = 6): PublicCat[] {
  return sortCats(
    cats.filter((cat) => cat.status === current.status && cat.slug !== current.slug),
  ).slice(0, limit);
}

export function teamDisplayName(member: Pick<PublicTeam, "name">): string {
  return member.name.trim() || "Pendiente de CER";
}

export function resourcesForSection(
  resources: PublicResource[],
  section: PublicResource["section"],
): PublicResource[] {
  return sortResources(
    resources.filter(
      (resource) =>
        resource.section === section && (resource.placeholder || isHttpUrl(resource.url)),
    ),
  );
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

export function catPageTitle(cat: PublicCat): string {
  switch (cat.status) {
    case "available":
      return `${cat.name} · Gato en adopción en Molina de Segura`;
    case "adopted":
      return `${cat.name} · Adoptado en CER Molina Segura`;
    case "foster":
      return `${cat.name} · En acogida en CER Molina Segura`;
    case "memory":
      return `${cat.name} · En memoria · CER Molina Segura`;
  }
}

export function catMetaDescription(cat: PublicCat): string {
  const direct = cat.character.trim() || cat.description.trim();
  if (direct) return direct.slice(0, 155);

  const sex = cat.sex ? `, ${CAT_SEX_LABELS[cat.sex].toLowerCase()}` : "";
  const age = cat.age ? ` de ${cat.age}` : "";
  return `${cat.name}${sex}${age}, ${CAT_STATUS_LABELS[cat.status].toLowerCase()} en CER Molina Segura.`;
}

export function catImageAlt(cat: PublicCat): string {
  return (
    cat.alt.trim() ||
    `${cat.name}, ${CAT_STATUS_LABELS[cat.status].toLowerCase()} en CER Molina Segura`
  );
}
