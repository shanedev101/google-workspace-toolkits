/** The last files seen while the panel was open, kept only on this device. */
import { byId } from '../ui';
import type { FileKind } from './links';

interface Recent {
  title: string;
  url: string;
  kind: FileKind;
}

const LIMIT = 6;

async function load(): Promise<Recent[]> {
  const stored = await chrome.storage.local.get(['recentFiles']);
  return (stored.recentFiles as Recent[]) || [];
}

export async function addRecent(entry: Recent): Promise<void> {
  const others = (await load()).filter((item) => item.url !== entry.url);
  await chrome.storage.local.set({ recentFiles: [entry, ...others].slice(0, LIMIT) });
}

export async function renderRecent(kindLabel: (kind: FileKind) => string): Promise<void> {
  const files = await load();
  byId('recent').hidden = files.length === 0;
  const rows = files.map((file) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'row';
    link.href = file.url;
    link.target = '_blank';
    link.rel = 'noreferrer';
    const name = document.createElement('strong');
    name.textContent = file.title;
    const kind = document.createElement('span');
    kind.textContent = kindLabel(file.kind);
    link.append(name, kind);
    item.append(link);
    return item;
  });
  byId('recent-list').replaceChildren(...rows);
}

export function setupRecent(): void {
  byId('recent-clear').addEventListener('click', async () => {
    await chrome.storage.local.remove('recentFiles');
    byId('recent').hidden = true;
  });
}
