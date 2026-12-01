const RAW_BASE = import.meta.env.BASE_URL;

/**
 * Une una base y una ruta sin duplicar barras.
 * `base` puede ser "", "/" o "/algo" (con o sin barra final).
 */
export function joinBase(base: string, path = "/"): string {
  const cleanBase = base.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  if (cleanBase && (cleanPath === cleanBase || cleanPath.startsWith(`${cleanBase}/`))) {
    return cleanPath;
  }

  if (cleanPath === "/") return cleanBase ? `${cleanBase}/` : "/";

  return `${cleanBase}${cleanPath}`;
}

/** Ruta absoluta del sitio actual. La base por defecto es "/". */
export const getPath = (path = "/") => joinBase(RAW_BASE, path);
