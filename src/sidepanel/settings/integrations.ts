/** Turns the on-page buttons on and off, asking Chrome for each site only when needed. */
import {
  loadSectionStates,
  originsToRemove,
  SECTION_KEYS,
  SECTIONS,
  type SectionKey,
} from '../../shared/sections';

const matches = (url: string, patterns: string[]) =>
  patterns.some((pattern) => new RegExp('^' + pattern.replace(/\*/g, '.*')).test(url));

/** Tells open tabs about the change, and injects the scripts into tabs opened before it. */
async function notifyTabs(key: SectionKey, enabled: boolean): Promise<void> {
  const { origins, scripts } = SECTIONS[key];
  for (const tab of await chrome.tabs.query({})) {
    if (!tab.id || !tab.url || !matches(tab.url, origins)) continue;
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: 'INTEGRATION_STATE_CHANGE',
        section: key,
        enabled,
      });
    } catch {
      // No script in the tab yet.
      if (!enabled) continue;
      for (const script of scripts) {
        if (!matches(tab.url, script.matches || [])) continue;
        await chrome.scripting
          .executeScript({
            target: { tabId: tab.id, allFrames: script.allFrames || false },
            files: script.js || [],
          })
          .catch((error) => console.warn(`Could not add scripts to tab ${tab.id}:`, error));
      }
    }
  }
}

async function save(key: SectionKey, enabled: boolean): Promise<void> {
  const states = await loadSectionStates();
  await chrome.storage.local.set({ pageSections: { ...states, [key]: enabled } });
}

async function enable(key: SectionKey): Promise<void> {
  const { scripts } = SECTIONS[key];
  await save(key, true);
  const ids = scripts.map((script) => script.id);
  await chrome.scripting.unregisterContentScripts({ ids }).catch(() => {});
  await chrome.scripting.registerContentScripts(scripts);
  await notifyTabs(key, true);
}

async function disable(key: SectionKey): Promise<void> {
  await save(key, false);
  await notifyTabs(key, false);
  const ids = SECTIONS[key].scripts.map((script) => script.id);
  await chrome.scripting.unregisterContentScripts({ ids }).catch(() => {});
  const origins = originsToRemove(key, await loadSectionStates());
  // Chrome refuses when another granted site still covers this one, which is fine.
  await chrome.permissions.remove({ origins }).catch(() => {});
}

export async function setupIntegrations(): Promise<void> {
  const states = await loadSectionStates();
  await chrome.storage.local.set({ pageSections: states });

  for (const key of SECTION_KEYS) {
    const checkbox = document.getElementById(`${key}-enabled`) as HTMLInputElement | null;
    if (!checkbox) continue;
    checkbox.checked = states[key];
    if (states[key]) {
      notifyTabs(key, true).catch((error) => console.error(`Could not start ${key}:`, error));
    }

    // A click handler, because Chrome only asks for permission right after a user action.
    checkbox.addEventListener('click', async () => {
      try {
        if (!checkbox.checked) return await disable(key);
        const granted = await chrome.permissions.request({ origins: SECTIONS[key].origins });
        if (!granted) checkbox.checked = false;
        else await enable(key);
      } catch (error) {
        console.error(`Could not change ${key}:`, error);
        checkbox.checked = false;
      }
    });
  }
}
