/// <reference types="astro/client" />

import type { SessionUser } from "@lib/auth/types";

declare global {
  namespace App {
    interface Locals {
      /** Usuario del backoffice resuelto por el middleware en cada petición. */
      user: SessionUser | null;
    }
  }

  interface ImportMetaEnv {
    readonly FIREBASE_PROJECT_ID?: string;
    readonly FIREBASE_CLIENT_EMAIL?: string;
    readonly FIREBASE_PRIVATE_KEY?: string;
    readonly FIREBASE_WEB_API_KEY?: string;
    readonly CLOUDINARY_CLOUD_NAME?: string;
    readonly CLOUDINARY_API_KEY?: string;
    readonly CLOUDINARY_API_SECRET?: string;
    readonly CLOUDINARY_FOLDER_PREFIX?: string;
    readonly ADMIN_INSECURE_COOKIE?: string;
  }
}

export {};
