import { defineMiddleware } from "astro:middleware";
import type { AstroCookies } from "astro";

import { resolveSessionUser } from "@lib/auth/guard";
import { SESSION_COOKIE, verifySession } from "@lib/auth/session";
import type { SessionUser } from "@lib/auth/types";
import { getPath } from "@utils/paths";

// En dev y en el build de Node, context.url incluye el base del sitio.
// Todas las comprobaciones internas trabajan sin base.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(pathname: string): string {
  if (BASE && (pathname === BASE || pathname.startsWith(`${BASE}/`))) {
    return pathname.slice(BASE.length) || "/";
  }
  return pathname;
}

function isAdminPath(path: string): boolean {
  return path === "/admin" || path.startsWith("/admin/");
}

function isProtectedApi(path: string): boolean {
  return path.startsWith("/_actions/") || path.startsWith("/api/admin/");
}

async function readSession(cookies: AstroCookies): Promise<SessionUser | null> {
  const cookie = cookies.get(SESSION_COOKIE)?.value;
  if (!cookie) return null;

  const verified = await verifySession(cookie);
  if (!verified) return null;

  try {
    return await resolveSessionUser(verified.uid, verified.email);
  } catch (error) {
    console.error("[admin] No se ha podido leer users/{uid}", error);
    return null;
  }
}

export const onRequest = defineMiddleware(async (context, next) => {
  const path = stripBase(context.url.pathname);
  const adminArea = isAdminPath(path);
  const loginPage = path === "/admin/login";
  const authApi = path === "/api/auth/login" || path === "/api/auth/logout";

  context.locals.user = null;

  if (adminArea || isProtectedApi(path)) {
    context.locals.user = await readSession(context.cookies);
  }

  if (adminArea && !loginPage && !context.locals.user) {
    const nextPath = `${path}${context.url.search}`;
    const target = `${getPath("/admin/login")}?next=${encodeURIComponent(nextPath)}`;
    return context.redirect(target, 302);
  }

  if (loginPage && context.locals.user) {
    return context.redirect(getPath("/admin"), 302);
  }

  if (isProtectedApi(path) && !context.locals.user) {
    return new Response(JSON.stringify({ error: "No autenticado" }), {
      status: 401,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }

  if (authApi) {
    const response = await next();
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const response = await next();

  if (adminArea) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Referrer-Policy", "same-origin");
  }

  return response;
});
