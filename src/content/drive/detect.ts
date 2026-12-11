/**
 * -----------------------------------------------------------------------------
 * GOOGLE DRIVE PREVIEW DETECTION WORKAROUNDS (OPEN SOURCE / MV3 COMPATIBLE)
 * -----------------------------------------------------------------------------
 * Google Drive dynamically renders previews using complex, sandboxed, and asynchronous
 * layouts. To robustly detect and render Markdown previews, this script uses:
 *
 * 1. STRING SUBSTRING MATCHING: Google Drive's filename containers in the top bar
 *    also contain action buttons (e.g. "Open with", "Print"). If we read `textContent`,
 *    the names of these actions are concatenated with the filename (e.g., "README.mdOpen with").
 *    We extract the true filename by searching for the extension index and cutting the string.
 *
 * 2. ASYNCHRONOUS POLLING RETRY: The filename container renders instantly, but the
 *    actual text container (iframe/pre) takes up to 1.5 seconds to fetch and load.
 *    We run a high-performance 200ms polling cycle to inject the button as soon as
 *    the content frame becomes accessible, avoiding race conditions.
 */

function isElementVisible(el: HTMLElement): boolean {
  if (el.offsetWidth === 0 && el.offsetHeight === 0) {
    return false;
  }

  const dialog = el.closest('[role="dialog"]');
  if (dialog) {
    const dialogEl = dialog as HTMLElement;
    if (dialogEl.offsetWidth === 0 && dialogEl.offsetHeight === 0) {
      return false;
    }
  }

  return true;
}

// Helper to find the preview header and extract the filename robustly.
export function findPreviewHeader(): {
  element: HTMLElement;
  fileName: string;
  fileId: string | null;
} | null {
  // Check if we are on a standalone viewer page (direct view)
  const urlMatch = window.location.href.match(/[/]file[/]d[/]([^/]+)/);
  if (urlMatch && window.location.href.includes('/view')) {
    const fileId = urlMatch[1];
    const titleText = document.title || '';
    const suffixes = [' - Google Drive', ' - Google Viewer', ' - Google Docs', ' - Google Sheets'];
    let fileName = titleText;
    for (const suffix of suffixes) {
      if (fileName.endsWith(suffix)) {
        fileName = fileName.substring(0, fileName.length - suffix.length);
        break;
      }
    }
    const extensions = ['.md', '.markdown', '.txt'];
    const hasMarkdownExt = extensions.some((ext) => fileName.toLowerCase().endsWith(ext));
    if (hasMarkdownExt) {
      const headerEl = document.querySelector(
        '.ndfHFb-c516Te, .a-da-Ia-T-A, [role="heading"]'
      ) as HTMLElement;
      return { element: headerEl || document.body, fileName, fileId };
    }
  }

  // Query all headings, dialog titles, and any divs/spans inside dialogs to capture filename robustly
  const candidates = document.querySelectorAll(
    '[role="dialog"] div, [role="dialog"] span, [role="dialog"] [role="heading"], .ndfHFb-c516Te div, .ndfHFb-c516Te span, .a-da-Ia-T-A, [role="heading"]'
  );

  const extensions = ['.md', '.markdown', '.txt'];
  for (const el of Array.from(candidates)) {
    const htmlEl = el as HTMLElement;
    if (!isElementVisible(htmlEl)) {
      continue;
    }

    const text = htmlEl.textContent?.trim() || '';

    // Attempt to extract metadata JSON if Drive inlined it
    const idMatch = text.match(/"id"\s*:\s*"([^"]+)"/);
    const titleMatch = text.match(/"title"\s*:\s*"([^"]+)"/);

    if (idMatch && titleMatch) {
      const fileId = idMatch[1];
      const fileName = titleMatch[1];
      const hasMarkdownExt = extensions.some((ext) => fileName.toLowerCase().endsWith(ext));
      if (hasMarkdownExt) {
        return { element: htmlEl, fileName, fileId };
      }
    }

    // Fallback substring matching for plain elements
    for (const ext of extensions) {
      const idx = text.toLowerCase().indexOf(ext);
      if (idx !== -1) {
        // Cut the string right after the extension to eliminate any concatenated button text
        const fileName = text.substring(0, idx + ext.length).trim();
        // Filename is single-line, clean, and under 100 characters
        if (fileName.length < 100 && !fileName.includes('\n')) {
          // Try to extract file ID from URL as final fallback
          const urlMatch = window.location.href.match(/[/]file[/]d[/]([^/]+)/);
          const fileId = urlMatch ? urlMatch[1] : null;
          return { element: htmlEl, fileName, fileId };
        }
      }
    }
  }
  return null;
}

// Helper to locate the actual document viewer where raw text is displayed.
export function findTextContainer(): HTMLElement | null {
  // 0. The current viewer renders Markdown as a document.
  const rendered = document.querySelector<HTMLElement>('div[role="document"]');
  if (rendered && isElementVisible(rendered)) return rendered;

  // 1. Check for standard preformatted text viewers
  const pre = document.querySelector('pre');
  if (pre && isElementVisible(pre)) return pre;

  // 2. Check for legacy text viewer classes
  const classContainer = document.querySelector('.a-d-kb');
  if (classContainer && isElementVisible(classContainer as HTMLElement))
    return classContainer as HTMLElement;

  // 3. Scan all variations of Drive document preview iframe containers
  const iframeSelectors = [
    'iframe.a-da-Ia-d',
    'iframe[src*="viewer"]',
    'iframe[src*="drive.google.com/viewer"]',
    'iframe[src*="docs.google.com/viewer"]',
    'iframe[title="Preview"]',
    '.ndfHFb-c516Te-bN97Pc iframe',
    '[role="dialog"] iframe',
    'iframe', // Fallback to any iframe on the page when preview modal is active
  ];

  for (const sel of iframeSelectors) {
    const iframe = document.querySelector(sel);
    if (iframe && isElementVisible(iframe as HTMLElement)) return iframe as HTMLElement;
  }

  return null;
}
