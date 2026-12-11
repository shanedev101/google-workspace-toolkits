/**
 * Markdown to HTML that Google Docs keeps when pasted. Styles are inline because
 * Docs ignores style sheets. Math stays as typed.
 */
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({ html: false, linkify: true });
const CELL = 'border:1px solid #9aa5b1;padding:4px 8px';
const CODE = 'font-family:Consolas,monospace;background-color:#f1f3f5';

export function toDocsHtml(markdown: string): string {
  return md
    .render(markdown)
    .replace(/<table>/g, '<table style="border-collapse:collapse">')
    .replace(/<(td|th)(?: style="([^"]*)")?>/g, (_all, tag, style) => {
      return `<${tag} style="${CELL}${style ? `;${style}` : ''}">`;
    })
    .replace(/<pre>/g, `<pre style="${CODE};padding:8px">`)
    .replace(/<code(?=[ >])/g, `<code style="${CODE}"`);
}
