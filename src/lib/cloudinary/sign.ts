import { createHash, randomUUID } from "node:crypto";

import { env } from "@lib/env";

export const MEDIA_SCOPES = ["cats", "posts", "team"] as const;
export type MediaScope = (typeof MEDIA_SCOPES)[number];

export function toMediaScope(value: string): MediaScope {
  if (!(MEDIA_SCOPES as readonly string[]).includes(value)) {
    throw new Error("Carpeta de medios no permitida.");
  }
  return value as MediaScope;
}

/** La raíz siempre es de desarrollo: dev/... Nunca producción. */
export function cloudinaryFolder(scope: MediaScope): string {
  const prefix = env("CLOUDINARY_FOLDER_PREFIX")
    .trim()
    .replace(/^\/+|\/+$/g, "");

  if (prefix !== "dev" && !prefix.startsWith("dev/")) {
    throw new Error("CLOUDINARY_FOLDER_PREFIX debe apuntar al espacio de desarrollo (dev/...).");
  }

  return `${prefix}/${scope}`;
}

export interface SignedUpload {
  cloudName: string;
  apiKey: string;
  uploadUrl: string;
  /** Carpeta real de Cloudinary (dynamic folders). */
  folder: string;
  /** Nombre del asset dentro de la carpeta. Se envía como public_id. */
  publicId: string;
  /** public_id completo que devolverá Cloudinary: carpeta/nombre. */
  fullPublicId: string;
  timestamp: number;
  signature: string;
}

/**
 * Firma una subida directa a Cloudinary.
 *
 * La cuenta usa dynamic folders: el `public_id` por sí solo no crea carpetas.
 * Se firman `folder` y `public_id` por separado para que el asset quede dentro
 * de dev/cer-molina-segura/<scope> y el panel de Cloudinary lo muestre ahí.
 */
export function signUpload(scope: MediaScope, assetName?: string): SignedUpload {
  const folder = cloudinaryFolder(scope);
  const publicId = (assetName ?? randomUUID()).trim();

  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(publicId)) {
    throw new Error("El nombre del asset no es válido.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string> = {
    folder,
    public_id: publicId,
    timestamp: String(timestamp),
  };

  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const signature = createHash("sha1")
    .update(`${toSign}${env("CLOUDINARY_API_SECRET")}`)
    .digest("hex");

  return {
    cloudName: env("CLOUDINARY_CLOUD_NAME"),
    apiKey: env("CLOUDINARY_API_KEY"),
    uploadUrl: `https://api.cloudinary.com/v1_1/${env("CLOUDINARY_CLOUD_NAME")}/image/upload`,
    folder,
    publicId,
    fullPublicId: `${folder}/${publicId}`,
    timestamp,
    signature,
  };
}
