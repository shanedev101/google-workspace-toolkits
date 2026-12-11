/** Starts the side panel: theme, language and the four tabs. */
import './saduo-fonts.css';
import './saduo-tokens.css';
import './panel.css';
import './controls.css';
import './select.css';
import { setupTableTab } from './convert/view';
import { setupRecent } from './file/recent';
import { setupFileTab } from './file/view';
import { setLanguage, type Language } from './i18n';
import { setupWriteTab } from './preview/view';
import { setupSettingsTab } from './settings/view';
import { byId, showTab, TABS, type TabName } from './ui';

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
let themeMode = 'auto';
const isDark = () => (themeMode === 'auto' ? systemDark.matches : themeMode === 'dark');

function applyTheme(): void {
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
}

function setupTabs(): void {
  TABS.forEach((name, index) => {
    const tab = byId(`tab-${name}`);
    tab.addEventListener('click', () => showTab(name));
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      const next = TABS[(index + step + TABS.length) % TABS.length];
      showTab(next);
      byId(`tab-${next}`).focus();
    });
  });
}

/** The VI | EN switch. The choice also changes the buttons on Google pages. */
function setupLanguage(initial: Language): void {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-lang]')];
  const use = (language: Language) => {
    setLanguage(language);
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    }
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.lang as Language;
      chrome.storage.local.set({ language });
      use(language);
    });
  }
  use(initial);
}

async function start(): Promise<void> {
  const stored = await chrome.storage.local.get([
    'themeMode',
    'language',
    'panelTab',
    'sheetsBtnPosition',
    'driveBtnPosition',
    'autoPreview',
  ]);
  themeMode = (stored.themeMode as string) || 'auto';
  const language: Language =
    (stored.language as Language) || (navigator.language.startsWith('vi') ? 'vi' : 'en');

  applyTheme();
  setupLanguage(language);
  setupTabs();
  showTab((stored.panelTab as TabName) || 'file');
  setupRecent();
  setupFileTab();
  setupTableTab();
  const renderPreview = setupWriteTab(isDark);

  const themeChanged = (mode: string) => {
    themeMode = mode;
    applyTheme();
    renderPreview();
  };
  systemDark.addEventListener('change', () => themeChanged(themeMode));
  setupSettingsTab(stored, themeChanged);

  byId('app-version').textContent = `v${chrome.runtime.getManifest().version}`;
}

start();
