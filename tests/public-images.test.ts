import { describe, expect, it } from "vitest";

import {
  cloudinaryImage,
  cloudinaryOgImage,
  cloudinarySrcSet,
  isCloudinaryUrl,
} from "../src/lib/public/images";

const url =
  "https://res.cloudinary.com/demo/image/upload/v1/dev/cer-molina-segura/cats/blas.webp";

describe("imágenes de Cloudinary", () => {
  it("detecta solo URLs de Cloudinary", () => {
    expect(isCloudinaryUrl(url)).toBe(true);
    expect(isCloudinaryUrl("https://example.com/gato.jpg")).toBe(false);
    expect(isCloudinaryUrl("/assets/gato.webp")).toBe(false);
  });

  it("añade la transformación sin tocar el resto", () => {
    expect(cloudinaryImage(url, 560, 700)).toBe(
      "https://res.cloudinary.com/demo/image/upload/c_fill,w_560,h_700,f_auto,q_auto/v1/dev/cer-molina-segura/cats/blas.webp",
    );
  });

  it("deja intactas las URLs que no son de Cloudinary", () => {
    expect(cloudinaryImage("https://example.com/gato.jpg", 560, 700)).toBe(
      "https://example.com/gato.jpg",
    );
  });

  it("construye srcset con la proporción pedida", () => {
    const srcset = cloudinarySrcSet(url, [320, 640], 4 / 5);

    expect(srcset).toContain("w_320,h_400");
    expect(srcset).toContain("w_640,h_800");
    expect(srcset?.match(/w_\d+/g)).toHaveLength(2);
    expect(cloudinarySrcSet("https://example.com/gato.jpg", [320], 1)).toBeUndefined();
  });

  it("genera la imagen social 1200x630", () => {
    expect(cloudinaryOgImage(url)).toContain("w_1200,h_630");
  });
});
