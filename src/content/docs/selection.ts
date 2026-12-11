/** Reads and recognises the text selected in Google Docs. */
export function isMarkdownSelection(text: string): boolean {
  if (!text || text.trim().length < 3) return false;

  // Explicitly wrapped blocks are perfectly identified
  if (/^```(?:markdown|md|math)?\s*[\s\S]*?\s*```$/i.test(text.trim())) {
    return true;
  }

  const rules = [
    /^#+\s+/m, // Headings
    /^\s*[-*+]\s+/m, // Lists
    /^\s*\d+\.\s+/m, // Number lists
    /`[^`]+`/m, // Code inline
    /```/m, // Code block
    /\[.+\]\(.+\)/m, // Links
    /\*\*.+\*\*/m, // Bold
    /___.+___/m, // Underline/Bold
    /\$\$.+\$\$/ms, // KaTeX block math
    /\$[^\s$][^$]*?[^\s$]\$/, // KaTeX inline math
  ];

  return rules.some((rule) => rule.test(text));
}

// Helper to get selected text from Google Docs (including hidden event target iframe/textarea selection)
export function getSelectedDocsText(): string {
  // 1. Try standard window selection
  let text = window.getSelection()?.toString() || '';
  if (text.trim()) return text;

  // 2. Try the Google Docs event-target elements (iframe or textarea)
  const el = document.querySelector('.docs-texteventtarget-iframe, .docs-texteventtarget');
  if (el) {
    const tagName = el.tagName.toLowerCase();
    if (tagName === 'iframe') {
      const iframe = el as HTMLIFrameElement;
      if (iframe.contentWindow) {
        try {
          text = iframe.contentWindow.document.getSelection()?.toString() || '';
          if (text.trim()) return text;
        } catch (_e) {
          // Intentionally ignored - reading selection from a cross-origin
          // iframe throws a SecurityError; fall through to the next strategy.
        }
      }
    } else if (tagName === 'textarea') {
      const textarea = el as HTMLTextAreaElement;
      try {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        if (start !== null && end !== null && start !== end) {
          text = textarea.value.substring(start, end);
          if (text.trim()) return text;
        }
      } catch (_e) {
        // Intentionally ignored - textarea selection access may fail in
        // sandboxed contexts; fall through to the next strategy.
      }
    }
  }

  // 3. Fallback: Check docs-clip-shadow div
  const clipShadow = document.querySelector('.docs-clip-shadow');
  if (clipShadow) {
    text = clipShadow.textContent || '';
    if (text.trim()) return text;
  }

  return '';
}
