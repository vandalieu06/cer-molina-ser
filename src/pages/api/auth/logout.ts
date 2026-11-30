export const prerender = false;

import type { APIRoute } from "astro";

import { clearSessionCookie } from "@lib/auth/session";
import { getPath } from "@utils/paths";

export const POST: APIRoute = async ({ cookies, redirect }) => {
  clearSessionCookie(cookies);
  return redirect(getPath("/admin/login"), 303);
};
