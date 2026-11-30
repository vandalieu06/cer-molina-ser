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
  publicId: string;
  timestamp: number;
  signature: string;
}

/**
 * Firma una subida directa a Cloudinary. El secreto nunca sale del servidor:
 * el navegador solo recibe timestamp, api_key y la firma. La carpeta va dentro
 * de public_id para que Cloudinary no la duplique.
 */
export function signUpload(scope: MediaScope, publicId?: string): SignedUpload {
  const folder = cloudinaryFolder(scope);
  const id = publicId ?? `${folder}/${randomUUID()}`;

  if (!id.startsWith(`${folder}/`) || !/^[a-z0-9][a-z0-9/_-]*$/i.test(id)) {
    throw new Error("El public_id no pertenece a la carpeta permitida.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string> = {
    public_id: id,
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
    publicId: id,
    timestamp,
    signature,
  };
}
