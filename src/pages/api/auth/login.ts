export const prerender = false;

import type { APIRoute } from "astro";

import { recordAudit } from "@lib/admin/audit";
import { resolveSessionUser } from "@lib/auth/guard";
import { IdentityError, publicLoginMessage, signInWithPassword } from "@lib/auth/identity";
import { createSessionCookie, setSessionCookie } from "@lib/auth/session";
import { getDb } from "@lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getPath } from "@utils/paths";

interface Attempt {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, Attempt>();

function tooManyAttempts(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 0, resetAt: now + WINDOW_MS });
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function registerFailure(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

function safeNext(value: string): string {
  if (!value) return "/admin";
  if (value !== "/admin" && !value.startsWith("/admin/")) return "/admin";
  if (value.startsWith("//")) return "/admin";
  return value;
}

function loginUrl(error: string, next: string): string {
  const params = new URLSearchParams();
  if (error) params.set("error", error);
  if (next) params.set("next", next);
  const query = params.toString();
  return `${getPath("/admin/login")}${query ? `?${query}` : ""}`;
}

export const POST: APIRoute = async ({ request, cookies, redirect, clientAddress }) => {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? ""));

  if (!email || !password) {
    return redirect(loginUrl("invalid", next), 303);
  }

  const key = `${clientAddress}:${email}`;
  if (tooManyAttempts(key)) {
    return redirect(loginUrl("rate", next), 303);
  }

  try {
    const identity = await signInWithPassword(email, password);
    const user = await resolveSessionUser(identity.localId, identity.email || email);

    if (!user) {
      registerFailure(key);
      return redirect(loginUrl("inactive", next), 303);
    }

    const session = await createSessionCookie(identity.idToken);
    setSessionCookie(cookies, session);

    await getDb()
      .collection("users")
      .doc(user.uid)
      .set({ lastLoginAt: FieldValue.serverTimestamp() }, { merge: true });

    await recordAudit({
      action: "login",
      collection: "users",
      docId: user.uid,
      actor: user,
      summary: `Inicio de sesión de ${user.email}.`,
    });

    attempts.delete(key);
    return redirect(getPath(next), 303);
  } catch (error) {
    registerFailure(key);

    if (error instanceof IdentityError) {
      const code = error.code;
      if (code === "TOO_MANY_ATTEMPTS_TRY_LATER") {
        return redirect(loginUrl("rate", next), 303);
      }
      if (code === "USER_DISABLED") {
        return redirect(loginUrl("inactive", next), 303);
      }
      console.warn(`[admin] Login rechazado: ${publicLoginMessage(code)}`);
      return redirect(loginUrl("credentials", next), 303);
    }

    console.error("[admin] Error inesperado en el login", error);
    return redirect(loginUrl("missing", next), 303);
  }
};
