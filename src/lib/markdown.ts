import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false, linkify: true, breaks: false });

/** Markdown de noticias. El HTML crudo se escapa siempre. */
export function renderMarkdown(text: string): string {
  // Regla de copy del proyecto: sin em dash.
  return markdown.render(text.replace(/\u2014/g, "-"));
}
