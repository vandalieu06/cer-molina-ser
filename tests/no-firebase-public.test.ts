import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOTS = ["src/pages", "src/components", "src/lib/public"];

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = join(directory, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("separación de la web pública", () => {
  it("no importa Firebase en páginas ni componentes públicos", () => {
    const files = ROOTS.flatMap(walk).filter((file) => {
      if (!file.endsWith(".astro") && !file.endsWith(".ts")) return false;
      if (file.includes("/admin/")) return false;
      if (file.includes("/api/")) return false;
      return true;
    });

    const offenders = files.filter((file) => {
      const source = readFileSync(file, "utf8");
      return /firebase-admin|from\s+["']firebase\//.test(source);
    });

    expect(offenders).toEqual([]);
  });
});
