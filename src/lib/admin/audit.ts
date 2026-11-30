import type { SessionUser } from "@lib/auth/types";
import { getDb } from "@lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export interface AuditEntry {
  action: "create" | "update" | "archive" | "invite" | "role" | "deactivate" | "revoke";
  collection: "cats" | "posts" | "team" | "resources" | "users";
  docId: string;
  actor: SessionUser;
  summary: string;
}

/**
 * Auditoría mínima en Firestore. Si el registro falla no se rompe la operación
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
