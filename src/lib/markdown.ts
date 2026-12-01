import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false, linkify: true, breaks: false });

/** Markdown de noticias. El HTML crudo se escapa siempre. */
export function renderMarkdown(text: string): string {
  return markdown.render(text);
}
