/** Small helpers shared by the panel tabs. */
import { t } from './i18n';

export const byId = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(message: string): void {
  const el = byId('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast(t('copied'));
  } catch {
    toast(t('copyFailed'));
  }
}

/** Replaces the content of a text box with the clipboard and announces the change. */
export async function pasteInto(box: HTMLTextAreaElement): Promise<void> {
  try {
    setText(box, await navigator.clipboard.readText());
  } catch {
    box.focus();
    toast(t('pasteFailed'));
  }
}

export function setText(box: HTMLTextAreaElement, text: string): void {
  box.value = text;
  box.dispatchEvent(new Event('input'));
}

export type TabName = 'file' | 'table' | 'write' | 'settings';
export const TABS: TabName[] = ['file', 'table', 'write', 'settings'];

export function showTab(name: TabName): void {
  for (const tab of TABS) {
    const selected = tab === name;
    byId(`tab-${tab}`).setAttribute('aria-selected', String(selected));
    byId(`tab-${tab}`).tabIndex = selected ? 0 : -1;
    byId(`panel-${tab}`).hidden = !selected;
  }
  chrome.storage.local.set({ panelTab: name });
}
