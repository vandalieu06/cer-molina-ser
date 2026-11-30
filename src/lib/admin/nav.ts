import type { SessionUser } from "@lib/auth/types";
import { getDb } from "@lib/firebase/admin";
import type { NavCounts } from "@layouts/AdminLayout.astro";

/**
 * Contadores de la navegación. Usa agregados de Firestore, que no leen documentos.
 * Si Firestore falla, el shell se renderiza sin contadores.
 */
export async function loadNavCounts(user: SessionUser): Promise<NavCounts> {
  const db = getDb();

  const [cats, posts, team, resources, users] = await Promise.all([
    db.collection("cats").count().get(),
    db.collection("posts").count().get(),
    db.collection("team").count().get(),
    db.collection("resources").count().get(),
    user.role === "admin" ? db.collection("users").count().get() : Promise.resolve(null),
  ]);

  return {
    cats: cats.data().count,
    posts: posts.data().count,
    team: team.data().count,
    resources: resources.data().count,
    ...(users ? { users: users.data().count } : {}),
  };
}
