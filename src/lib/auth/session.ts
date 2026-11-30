import type { AstroCookies } from "astro";

import { getAuthAdmin } from "@lib/firebase/admin";
import { optionalEnv } from "@lib/env";

export const SESSION_COOKIE = "__session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function useSecureCookie(): boolean {
  return optionalEnv("ADMIN_INSECURE_COOKIE") !== "1";
}

export async function createSessionCookie(idToken: string): Promise<string> {
  return getAuthAdmin().createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
  });
}

export function setSessionCookie(cookies: AstroCookies, value: string): void {
  cookies.set(SESSION_COOKIE, value, {
    path: "/",
    httpOnly: true,
    secure: useSecureCookie(),
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: "/" });
}

export interface VerifiedSession {
  uid: string;
  email: string;
}

/**
 * Verifica la cookie de sesión con checkRevoked=true: si la cuenta se desactiva
 * o se revocan sus tokens, la cookie deja de valer en la siguiente petición.
 */
export async function verifySession(value: string): Promise<VerifiedSession | null> {
  try {
    const decoded = await getAuthAdmin().verifySessionCookie(value, true);
    return { uid: decoded.uid, email: decoded.email ?? "" };
  } catch {
    return null;
  }
}
