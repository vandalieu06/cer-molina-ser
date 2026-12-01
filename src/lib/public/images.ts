const CLOUDINARY_HOST = "https://res.cloudinary.com/";
const UPLOAD_SEGMENT = "/upload/";

export function isCloudinaryUrl(url: string): boolean {
  return url.startsWith(CLOUDINARY_HOST) && url.includes(UPLOAD_SEGMENT);
}

/**
 * Añade una transformación de Cloudinary. Las URLs que no son de Cloudinary
 * se devuelven intactas: no se reescriben assets locales ni externos.
 */
export function cloudinaryImage(url: string, width: number, height: number): string {
  if (!isCloudinaryUrl(url)) return url;

  const transform = `c_fill,w_${Math.round(width)},h_${Math.round(height)},f_auto,q_auto`;
  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}${transform}/`);
}

/**
 * Construye un srcset con la misma proporción para todos los anchos.
 * `ratio` es ancho / alto (4:5 = 0.8, 16:9 = 1.777...).
 */
export function cloudinarySrcSet(
  url: string,
  widths: number[],
  ratio: number,
): string | undefined {
  if (!isCloudinaryUrl(url) || widths.length === 0) return undefined;

  return widths
    .map((width) => {
      const height = Math.round(width / ratio);
      return `${cloudinaryImage(url, width, height)} ${width}w`;
    })
    .join(", ");
}

/**
 * Las fichas de CER son carteles cuadrados con el gato en el centro. Para la
 * web usamos un recorte centrado en la foto del gato (el mismo encuadre del
 * prototipo, en coordenadas relativas para no depender del tamaño original).
 */
const CAT_CROP = "c_crop,w_0.46,h_0.46,x_0.26,y_0.11";

export function catImage(url: string, width: number, height: number): string {
  if (!isCloudinaryUrl(url)) return url;

  const transform = `${CAT_CROP}/c_fill,w_${Math.round(width)},h_${Math.round(height)},f_auto,q_auto`;
  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}${transform}/`);
}

export function catSrcSet(
  url: string,
  widths: number[],
  ratio: number,
): string | undefined {
  if (!isCloudinaryUrl(url) || widths.length === 0) return undefined;

  return widths
    .map((width) => {
      const height = Math.round(width / ratio);
      return `${catImage(url, width, height)} ${width}w`;
    })
    .join(", ");
}

export function cloudinaryOgImage(url: string): string {
  return cloudinaryImage(url, 1200, 630);
}
