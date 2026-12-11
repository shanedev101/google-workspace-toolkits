/**
 * Reads the raw text of a Drive file from the service worker, where the
 * extension's host permissions apply and page CORS does not.
 */
const MAX_CHARS = 2_000_000;

export type DriveFileResult = { ok: true; text: string } | { ok: false; error: string };

/**
 * Builds the download address of a file for the account the page is using.
 * In: fileId '1aCvHl1O3fEj', pageUrl 'https://drive.google.com/drive/u/1/my-drive'.
 * Out: 'https://drive.google.com/uc?export=download&id=1aCvHl1O3fEj&authuser=1',
 * or null when the id is malformed or the page is not Google Drive.
 */
export function driveDownloadUrl(fileId: unknown, pageUrl: string): string | null {
  if (typeof fileId !== 'string' || !/^[\w-]{10,}$/.test(fileId)) return null;
  let page: URL;
  try {
    page = new URL(pageUrl);
  } catch {
    return null;
  }
  if (page.origin !== 'https://drive.google.com') return null;

  const account = page.pathname.match(/\/u\/(\d+)\//)?.[1] ?? page.searchParams.get('authuser');
  const url = new URL('https://drive.google.com/uc');
  url.searchParams.set('export', 'download');
  url.searchParams.set('id', fileId);
  if (account && /^\d+$/.test(account)) url.searchParams.set('authuser', account);
  return url.href;
}

/** Downloads the file as text. An HTML answer means a sign-in or warning page. */
export async function fetchDriveFile(
  fileId: unknown,
  pageUrl: string,
  fetchFn: typeof fetch = fetch
): Promise<DriveFileResult> {
  const url = driveDownloadUrl(fileId, pageUrl);
  if (!url) return { ok: false, error: 'bad request' };
  try {
    const response = await fetchFn(url, { credentials: 'include' });
    if (!response.ok) return { ok: false, error: `http ${response.status}` };
    if ((response.headers.get('content-type') || '').includes('text/html')) {
      return { ok: false, error: 'not a file' };
    }
    const text = await response.text();
    if (text.length > MAX_CHARS) return { ok: false, error: 'file too large' };
    return { ok: true, text };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}
