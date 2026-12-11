/** Gets the Markdown source of the file shown in the Drive preview. */

/** Asks the service worker to download the file. Returns '' when it cannot. */
async function downloadText(fileId: string): Promise<string> {
  try {
    const result = await chrome.runtime.sendMessage({ type: 'GET_DRIVE_FILE', fileId });
    return result?.ok ? (result.text as string) : '';
  } catch {
    return '';
  }
}

/** Reads text already on the page: a raw text viewer or a same-origin iframe. */
function readFromPage(container: HTMLElement): string {
  // A rendered document has lost its Markdown marks, so it is not a source.
  if (container.getAttribute('role') === 'document') return '';
  if (container.tagName !== 'IFRAME') {
    return container.innerText || container.textContent || '';
  }
  try {
    const body = (container as HTMLIFrameElement).contentDocument?.body;
    return body?.innerText || body?.textContent || '';
  } catch {
    return '';
  }
}

export function requestTextFromIframes() {
  document.querySelectorAll('iframe').forEach((iframe) => {
    iframe.contentWindow?.postMessage({ type: 'WORKSPACE_TOOLKIT_FOR_GOOGLE_REQUEST_TEXT' }, '*');
  });
}

/** Waits up to 1.5 seconds for a preview iframe to post its text. */
function waitForIframeText(getIframeText: () => string | null): Promise<string> {
  requestTextFromIframes();
  return new Promise((resolve) => {
    let elapsed = 0;
    const poll = setInterval(() => {
      elapsed += 100;
      const text = getIframeText();
      if (text || elapsed >= 1500) {
        clearInterval(poll);
        resolve(text || '');
      }
    }, 100);
  });
}

/** Tries the exact file first, then what the page shows. Returns '' if all fail. */
export async function getRawText(
  container: HTMLElement,
  fileId: string | null,
  getIframeText: () => string | null
): Promise<string> {
  if (fileId) {
    const downloaded = await downloadText(fileId);
    if (downloaded.trim()) return downloaded;
  }
  const onPage = readFromPage(container);
  if (onPage.trim()) return onPage;
  const posted = getIframeText();
  if (posted) return posted;
  return container.tagName === 'IFRAME' ? waitForIframeText(getIframeText) : '';
}
