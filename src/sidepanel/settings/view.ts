/** The "Settings" tab. */
import { onLanguage, setLanguage, t, type Language, type TextKey } from '../i18n';
import { byId, showTab, toast } from '../ui';
import { setupIntegrations } from './integrations';

const POSITIONS: [string, TextKey][] = [
  ['bottom-right', 'bottomRight'],
  ['bottom-left', 'bottomLeft'],
  ['top-right', 'topRight'],
  ['top-left', 'topLeft'],
];

/** Keeps a select box in step with one stored value. */
function bindSelect(id: string, key: string, stored: unknown, changed?: (value: string) => void) {
  const select = byId<HTMLSelectElement>(id);
  if (typeof stored === 'string') select.value = stored;
  select.addEventListener('change', () => {
    chrome.storage.local.set({ [key]: select.value });
    changed?.(select.value);
  });
}

/** The switch above the tabs. It needs at least one page integration to do anything. */
function bindAutoPreview(stored: unknown): void {
  const toggle = byId<HTMLInputElement>('auto-preview');
  toggle.checked = !!stored;
  toggle.addEventListener('change', () => {
    chrome.storage.local.set({ autoPreview: toggle.checked });
    const pages = ['docs-enabled', 'sheets-enabled', 'drive-enabled'];
    if (toggle.checked && !pages.some((id) => byId<HTMLInputElement>(id).checked)) {
      showTab('settings');
      toast(t('autoNeedsPage'));
    }
  });
}

export function setupSettingsTab(
  stored: Record<string, unknown>,
  language: Language,
  themeChanged: (mode: string) => void
): void {
  const positions = [...document.querySelectorAll<HTMLSelectElement>('select.position')];
  for (const select of positions) {
    select.replaceChildren(...POSITIONS.map(([value]) => new Option(value, value)));
  }
  onLanguage(() => {
    for (const select of positions) {
      POSITIONS.forEach(([, label], i) => (select.options[i].text = t(label)));
    }
  });

  bindSelect('language', 'language', language, (value) => setLanguage(value as Language));
  bindSelect('theme', 'themeMode', stored.themeMode, themeChanged);
  bindSelect('sheets-btn-position', 'sheetsBtnPosition', stored.sheetsBtnPosition);
  bindSelect('drive-btn-position', 'driveBtnPosition', stored.driveBtnPosition);
  bindAutoPreview(stored.autoPreview);
  setupIntegrations();
}
