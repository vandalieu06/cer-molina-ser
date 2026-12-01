import { recordAudit } from "@lib/admin/audit";
import { canRequestRebuild, rebuildWaitMinutes } from "@lib/admin/rebuild-policy";
import type { SessionUser } from "@lib/auth/types";
import { optionalEnv } from "@lib/env";
import { getDb } from "@lib/firebase/admin";

export interface RebuildRequest {
  requestedAt: number;
}

/**
 * Pide a Vercel un rebuild del proyecto. La URL del Deploy Hook es un secreto
 * de servidor y nunca se serializa al cliente.
 */
export async function requestRebuild(actor: SessionUser): Promise<RebuildRequest> {
  const hook = optionalEnv("VERCEL_DEPLOY_HOOK_URL")?.trim();

  if (!hook) {
    throw new Error(
      "Falta VERCEL_DEPLOY_HOOK_URL. Configúrala en el entorno del servidor.",
    );
  }

  const reference = getDb().collection("settings").doc("rebuild");
  const snapshot = await reference.get();
  const lastRequestedAt = snapshot.exists
    ? Number(snapshot.data()?.lastRequestedAt ?? 0)
    : 0;
  const now = Date.now();

  if (!canRequestRebuild(lastRequestedAt, now)) {
    throw new Error(
      `Ya se ha pedido una actualización hace poco. Espera ${rebuildWaitMinutes(lastRequestedAt, now)} minuto(s).`,
    );
  }

  const response = await fetch(hook, { method: "POST" });

  if (!response.ok) {
    throw new Error(
      `Vercel ha respondido ${response.status}. Revisa el Deploy Hook del proyecto.`,
    );
  }

  await reference.set(
    {
      lastRequestedAt: now,
      requestedBy: actor.email,
    },
    { merge: true },
  );

  await recordAudit({
    action: "rebuild",
    collection: "site",
    docId: "",
    actor,
    summary: `Reconstrucción de la web pública solicitada por ${actor.email}.`,
  });

  return { requestedAt: now };
}
