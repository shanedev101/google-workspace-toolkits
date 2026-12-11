/** Turns the address of a Google file into the links people usually build by hand. */
export type FileKind = 'doc' | 'sheet' | 'slides' | 'file' | 'folder';

export interface GoogleFile {
  kind: FileKind;
  id: string;
  /** Account number from the address, '' for the default account. */
  account: string;
  /** Open tab of a spreadsheet. */
  gid: string;
}

export type ActionKey =
  | 'copyLink'
  | 'copyMarkdown'
  | 'makeCopy'
  | 'previewLink'
  | 'directLink'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'csv'
  | 'pptx'
  | 'markdown'
  | 'present';

export interface FileAction {
  key: ActionKey;
  mode: 'copy' | 'open';
  text: string;
}

const EDITORS: Record<string, FileKind> = {
  document: 'doc',
  spreadsheets: 'sheet',
  presentation: 'slides',
};
const PATHS: Partial<Record<FileKind, string>> = {
  doc: 'document',
  sheet: 'spreadsheets',
  slides: 'presentation',
};

/**
 * In: 'https://docs.google.com/spreadsheets/u/1/d/abc123/edit#gid=7'.
 * Out: { kind: 'sheet', id: 'abc123', account: '1', gid: '7' }, or null for other pages.
 */
export function parseGoogleUrl(address: string): GoogleFile | null {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  const account = url.pathname.match(/\/u\/(\d+)\//)?.[1] ?? '';
  const gid = `${url.search}${url.hash}`.match(/[?#&]gid=(\d+)/)?.[1] ?? '0';

  if (url.hostname === 'docs.google.com') {
    const match = url.pathname.match(
      /^\/(document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/([\w-]{5,})/
    );
    return match ? { kind: EDITORS[match[1]], id: match[2], account, gid } : null;
  }
  if (url.hostname === 'drive.google.com') {
    const file = url.pathname.match(/\/file\/(?:u\/\d+\/)?d\/([\w-]{5,})/);
    if (file) return { kind: 'file', id: file[1], account, gid };
    const folder = url.pathname.match(/\/folders\/([\w-]{5,})/);
    if (folder) return { kind: 'folder', id: folder[1], account, gid };
  }
  return null;
}

/** The address to share, without account numbers or view settings. */
export function shareUrl(file: GoogleFile): string {
  if (file.kind === 'folder') return `https://drive.google.com/drive/folders/${file.id}`;
  if (file.kind === 'file') return `https://drive.google.com/file/d/${file.id}/view`;
  return `https://docs.google.com/${PATHS[file.kind]}/d/${file.id}/edit`;
}

/** In: 'Plan - Google Docs'. Out: 'Plan'. Works for translated product names too. */
export function cleanTitle(title: string): string {
  return title.replace(/\s[-–]\sGoogle\s[^-–]+$/, '').trim();
}

export function markdownLink(title: string, url: string): string {
  return `[${title.replace(/[[\]]/g, '\\$&')}](${url})`;
}

/** Download address of a document export, for the signed in account. */
export function exportUrl(file: GoogleFile, format: string): string {
  const base = `https://docs.google.com/${PATHS[file.kind]}/d/${file.id}`;
  const url = new URL(
    file.kind === 'slides' ? `${base}/export/${format}` : `${base}/export?format=${format}`
  );
  if (file.kind === 'sheet' && format === 'csv') url.searchParams.set('gid', file.gid);
  if (file.account) url.searchParams.set('authuser', file.account);
  return url.href;
}

export function fileActions(file: GoogleFile, title: string): FileAction[] {
  const link = shareUrl(file);
  const base = link.replace(/\/(edit|view)$/, '');
  const copy = (key: ActionKey, text: string): FileAction => ({ key, mode: 'copy', text });
  const open = (key: ActionKey, text: string): FileAction => ({ key, mode: 'open', text });
  const actions = [copy('copyLink', link), copy('copyMarkdown', markdownLink(title, link))];

  if (file.kind === 'folder') return actions;
  if (file.kind === 'file') {
    const direct = `https://drive.google.com/uc?export=download&id=${file.id}`;
    return [...actions, copy('directLink', direct), copy('previewLink', `${base}/preview`)];
  }
  actions.push(copy('makeCopy', `${base}/copy`), copy('previewLink', `${base}/preview`));
  const pdf = open('pdf', exportUrl(file, 'pdf'));
  if (file.kind === 'doc') {
    actions.push(pdf, open('word', exportUrl(file, 'docx')));
    actions.push(open('markdown', exportUrl(file, 'md')));
  } else if (file.kind === 'sheet') {
    actions.push(pdf, open('excel', exportUrl(file, 'xlsx')), open('csv', exportUrl(file, 'csv')));
  } else {
    actions.push(pdf, open('pptx', exportUrl(file, 'pptx')), open('present', `${base}/present`));
  }
  return actions;
}
