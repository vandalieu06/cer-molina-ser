/// <reference types="astro/client" />

import type { SessionUser } from "@lib/auth/types";

declare global {
  namespace App {
    interface Locals {
      /** Usuario del backoffice resuelto por el middleware en cada petición. */
      user: SessionUser | null;
    }
  }
}

export {};
