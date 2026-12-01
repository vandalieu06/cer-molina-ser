import { describe, expect, it } from "vitest";

import { renderMarkdown } from "../src/lib/markdown";

describe("render de markdown", () => {
  it("respeta negrita, títulos, listas y enlaces", () => {
    const html = renderMarkdown(
      "## Título\n\nTexto **en negrita** y un [enlace](https://example.com).\n\n- uno\n- dos",
    );

    expect(html).toContain("<h2>Título</h2>");
    expect(html).toContain("<strong>en negrita</strong>");
    expect(html).toContain('<a href="https://example.com">enlace</a>');
    expect(html.match(/<li>/g)).toHaveLength(2);
  });

  it("escapa el HTML crudo", () => {
    const html = renderMarkdown('<script>alert("xss")</script>');

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapa imágenes con HTML dentro del alt", () => {
    const html = renderMarkdown(
      '![<img src=x onerror=alert(1)>](https://example.com/a.png)',
    );

    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img");
  });

  it("permite markdown vacío sin romper", () => {
    expect(renderMarkdown("")).toBe("");
  });

  it("sustituye los em dash por guiones", () => {
    const html = renderMarkdown("Un gato —invisible— vuelve a casa");

    expect(html).not.toContain("—");
    expect(html).toContain("-");
  });
});
