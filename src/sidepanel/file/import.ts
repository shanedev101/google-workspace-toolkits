/** Reads the content of the open file into the panel. */
import { fetchDriveFile } from '../../background/driveFile';
import { exportUrl, type GoogleFile } from './links';

const READABLE = /\.(md|markdown|txt|csv|tsv|json)$/i;

export function canImport(file: GoogleFile, title: string): boolean {
  return (
    file.kind === 'doc' || file.kind === 'sheet' || (file.kind === 'file' && READABLE.test(title))
  );
}

/** Sites Chrome must allow before the file can be read. */
function originsFor(file: GoogleFile): string[] {
  const downloads = 'https://*.googleusercontent.com/*';
  if (file.kind === 'doc') return ['https://docs.google.com/document/*', downloads];
  if (file.kind === 'sheet') return ['https://docs.google.com/spreadsheets/*', downloads];
  return ['https://drive.google.com/*', 'https://drive.usercontent.google.com/*', downloads];
}

export type ImportResult = { ok: true; text: string } | { ok: false; reason: 'denied' | 'failed' };

/** Must be called from a click, because Chrome may ask for permission. */
export async function readFile(file: GoogleFile, pageUrl: string): Promise<ImportResult> {
  const granted = await chrome.permissions.request({ origins: originsFor(file) });
  if (!granted) return { ok: false, reason: 'denied' };

  if (file.kind === 'file') {
    const result = await fetchDriveFile(file.id, pageUrl);
    return result.ok ? result : { ok: false, reason: 'failed' };
  }
  try {
    const url = exportUrl(file, file.kind === 'doc' ? 'md' : 'csv');
    const response = await fetch(url, { credentials: 'include' });
    const isPage = (response.headers.get('content-type') || '').includes('text/html');
    if (!response.ok || isPage) return { ok: false, reason: 'failed' };
    return { ok: true, text: await response.text() };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
