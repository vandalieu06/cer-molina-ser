import { describe, expect, it } from "vitest";

import { joinBase } from "../src/utils/paths";

describe("joinBase", () => {
  it("deja las rutas intactas cuando la base es raíz", () => {
    expect(joinBase("/", "/")).toBe("/");
    expect(joinBase("/", "/adopciones/gatos")).toBe("/adopciones/gatos");
    expect(joinBase("/", "adopciones/gatos")).toBe("/adopciones/gatos");
    expect(joinBase("", "/")).toBe("/");
    expect(joinBase("", "")).toBe("/");
  });

  it("antepone una base con subpath", () => {
    expect(joinBase("/cer-molina-ser/", "/")).toBe("/cer-molina-ser/");
    expect(joinBase("/cer-molina-ser/", "/adopciones")).toBe("/cer-molina-ser/adopciones");
    expect(joinBase("/cer-molina-ser", "adopciones")).toBe("/cer-molina-ser/adopciones");
  });

  it("no duplica una ruta que ya lleva la base", () => {
    expect(joinBase("/cer-molina-ser", "/cer-molina-ser/admin")).toBe(
      "/cer-molina-ser/admin",
    );
    expect(joinBase("/cer-molina-ser/", "/cer-molina-ser/")).toBe("/cer-molina-ser/");
  });

  it("no confunde una ruta que empieza igual pero no es la base", () => {
    expect(joinBase("/cer", "/certificado")).toBe("/cer/certificado");
    expect(joinBase("/cer", "/cerrado")).toBe("/cer/cerrado");
  });

  it("normaliza barras finales sin romper las rutas", () => {
    expect(joinBase("///", "/foo")).toBe("/foo");
    expect(joinBase("/cer///", "/foo")).toBe("/cer/foo");
  });
});
