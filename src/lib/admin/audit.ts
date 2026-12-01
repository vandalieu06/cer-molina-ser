import type { SessionUser } from "@lib/auth/types";
import { getDb } from "@lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export type AuditAction =
  | "create"
  | "update"
  | "archive"
  | "invite"
  | "role"
  | "deactivate"
  | "revoke"
  | "login"
  | "rebuild";

export type AuditCollection = "cats" | "posts" | "team" | "resources" | "users" | "site";

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  create: "Creado",
  update: "Actualizado",
  archive: "Archivado",
  invite: "Invitación",
  role: "Cambio de rol",
  deactivate: "Desactivación",
  revoke: "Revocación",
  login: "Inicio de sesión",
  rebuild: "Reconstrucción",
};

export const AUDIT_COLLECTION_LABELS: Record<AuditCollection, string> = {
  cats: "Gato",
  posts: "Noticia",
  team: "Equipo",
  resources: "Recurso",
  users: "Usuario",
  site: "Web",
};

export interface AuditEntry {
  action: AuditAction;
  collection: AuditCollection;
  docId: string;
  actor: SessionUser;
  summary: string;
}

export interface AuditRecord {
  id: string;
  action: AuditAction;
  collection: AuditCollection;
  docId: string;
  actorUid: string;
  actorEmail: string;
  summary: string;
  at: Date | null;
}

/**
 * Auditoría en Firestore. Si el registro falla no se rompe la operación
 * principal: se deja rastro en consola y se sigue.
 */
export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await getDb()
      .collection("audit")
      .add({
        action: entry.action,
        collection: entry.collection,
        docId: entry.docId,
        actorUid: entry.actor.uid,
        actorEmail: entry.actor.email,
        summary: entry.summary,
        at: FieldValue.serverTimestamp(),
      });
  } catch (error) {
    console.error("[admin] No se ha podido registrar la auditoría", error);
  }
}

/** Últimas entradas de actividad, de la más reciente a la más antigua. */
export async function listAudit(limit = 300): Promise<AuditRecord[]> {
  const snapshot = await getDb()
    .collection("audit")
    .orderBy("at", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const at = data.at;

    return {
      id: doc.id,
      action: (data.action ?? "update") as AuditAction,
      collection: (data.collection ?? "cats") as AuditCollection,
      docId: typeof data.docId === "string" ? data.docId : "",
      actorUid: typeof data.actorUid === "string" ? data.actorUid : "",
      actorEmail: typeof data.actorEmail === "string" ? data.actorEmail : "",
      summary: typeof data.summary === "string" ? data.summary : "",
      at:
        at && typeof at === "object" && "toDate" in at
          ? (at as { toDate: () => Date }).toDate()
          : null,
    };
  });
}
