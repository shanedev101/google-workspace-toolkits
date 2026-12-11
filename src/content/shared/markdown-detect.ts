/**
 * Decides whether text is clearly Markdown. Stricter than the button check,
 * because auto preview opens by itself and must not fire on ordinary text.
 * In: '## Plan' or '$$x^2$$'. Out: true. In: 'Cost $5 and $10' or '=SUM(A1)'. Out: false.
 */
const SIGNS = [
  /```[\s\S]*```/, // fenced code
  /^```[\w-]*[ \t]*\n\s*\S/m, // code block nobody closed, common in a cell
  /^#{1,6}\s+\S/m, // heading
  /^\s*\|?\s*:?-{3,}:?\s*\|[\s|:-]*$/m, // table divider
  /^\s*[-*+]\s+\[[ xX]\]\s/m, // task list
  /\$\$[\s\S]+?\$\$/, // block math
  /\$(?!\s)[^$\n]*[\\^_={][^$\n]*(?<!\s)\$/, // inline math with TeX signs
  /\*\*\S[^*\n]*\*\*/, // bold
  /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/, // link
  /`[^`\n]+`/, // inline code
  /^\s*(?:[-*+]|\d+\.)\s+\S.*\n\s*(?:[-*+]|\d+\.)\s+\S/m, // list of two or more
];

export function looksLikeMarkdown(text: string): boolean {
  const value = text.trim();
  if (value.length < 3 || value.startsWith('=')) return false;
  return SIGNS.some((sign) => sign.test(value));
}

/** Removes a ```markdown wrapper around the whole text, so it renders instead of showing as code. */
export function stripFence(text: string): string {
  const value = text.trim();
  const match = value.match(/^```(?:markdown|md|math)?\n([\s\S]*?)\n?```$/i);
  return match ? match[1] : value;
}
