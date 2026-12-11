/** The "This file" tab: actions for the Google file in the active browser tab. */
import { onLanguage, t, type TextKey } from '../i18n';
import { byId, copyText, setText, showTab, toast } from '../ui';
import { canImport, readFile } from './import';
import { cleanTitle, fileActions, parseGoogleUrl, shareUrl, type FileKind } from './links';
import type { GoogleFile } from './links';
import { addRecent, renderRecent } from './recent';

const KIND_LABEL: Record<FileKind, TextKey> = {
  doc: 'kindDoc',
  sheet: 'kindSheet',
  slides: 'kindSlides',
  file: 'kindFile',
  folder: 'kindFolder',
};

let current: { file: GoogleFile; title: string; pageUrl: string } | null = null;

function actionRow(label: string, help: string, run: () => void): HTMLLIElement {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.className = 'row';
  const name = document.createElement('strong');
  name.textContent = label;
  button.append(name);
  if (help) {
    const hint = document.createElement('span');
    hint.textContent = help;
    button.append(hint);
  }
  button.addEventListener('click', run);
  item.append(button);
  return item;
}

function render(): void {
  byId('file-current').hidden = !current;
  byId('file-empty').hidden = !!current;
  if (!current) return;
  const { file, title } = current;

  byId('file-kind').textContent = t(KIND_LABEL[file.kind]);
  byId('file-title').textContent = title;

  const importButton = byId<HTMLButtonElement>('file-import');
  importButton.hidden = !canImport(file, title);
  const label: TextKey =
    file.kind === 'doc' ? 'importDoc' : file.kind === 'sheet' ? 'importSheet' : 'importFile';
  importButton.textContent = t(label);

  const rows = fileActions(file, title).map((action) => {
    const hasHelp = action.mode === 'copy';
    const help = hasHelp ? t(`${action.key}Help` as TextKey) : '';
    return actionRow(t(action.key), help, () => {
      if (action.mode === 'copy') copyText(action.text);
      else chrome.tabs.create({ url: action.text });
    });
  });
  byId('file-actions').replaceChildren(...rows);
}

async function runImport(): Promise<void> {
  if (!current) return;
  const { file, title, pageUrl } = current;
  const button = byId<HTMLButtonElement>('file-import');
  const label = button.textContent;
  button.disabled = true;
  button.textContent = t('importing');
  const result = await readFile(file, pageUrl);
  button.disabled = false;
  button.textContent = label;

  if (!result.ok) {
    toast(t(result.reason === 'denied' ? 'importDenied' : 'importFailed'));
    return;
  }
  const isTable = file.kind === 'sheet' || /\.(csv|tsv)$/i.test(title);
  setText(byId<HTMLTextAreaElement>(isTable ? 'table-input' : 'write-input'), result.text);
  showTab(isTable ? 'table' : 'write');
}

async function refresh(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const pageUrl = tab?.url || '';
  const file = parseGoogleUrl(pageUrl);
  const title = cleanTitle(tab?.title || '');
  current = file ? { file, title: title || shareUrl(file), pageUrl } : null;
  render();
  if (file && title) await addRecent({ title, url: shareUrl(file), kind: file.kind });
  await renderRecent((kind) => t(KIND_LABEL[kind]));
}

export function setupFileTab(): void {
  byId('file-import').addEventListener('click', runImport);
  chrome.tabs.onActivated.addListener(() => refresh());
  chrome.tabs.onUpdated.addListener((_id, change, tab) => {
    if (tab.active && (change.url || change.title)) refresh();
  });
  onLanguage(() => {
    refresh();
  });
}
