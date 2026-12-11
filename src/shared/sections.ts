/**
 * The three page integrations and which of them the user turned on. Chrome permission alone
 * cannot tell, because the Drive sites also cover the Docs and Sheets addresses.
 */
export type SectionKey = 'docs' | 'sheets' | 'drive';
export type SectionStates = Record<SectionKey, boolean>;

interface Section {
  origins: string[];
  scripts: chrome.scripting.RegisteredContentScript[];
}

export const SECTIONS: Record<SectionKey, Section> = {
  docs: {
    origins: ['https://docs.google.com/document/*'],
    scripts: [
      {
        id: 'content-docs',
        js: ['content-docs.js'],
        matches: ['https://docs.google.com/document/*'],
        runAt: 'document_end',
      },
    ],
  },
  sheets: {
    origins: ['https://docs.google.com/spreadsheets/*'],
    scripts: [
      {
        id: 'content-sheets',
        js: ['content-sheets.js'],
        matches: ['https://docs.google.com/spreadsheets/*'],
        runAt: 'document_end',
      },
    ],
  },
  drive: {
    origins: [
      'https://drive.google.com/*',
      'https://drive.usercontent.google.com/*',
      'https://*.googleusercontent.com/*',
      'https://docs.google.com/*',
    ],
    scripts: [
      {
        id: 'content-drive',
        js: ['content-drive.js'],
        matches: ['https://drive.google.com/*'],
        runAt: 'document_end',
      },
      {
        id: 'content-drive-iframe',
        js: ['content-drive-iframe.js'],
        matches: [
          'https://drive.google.com/*',
          'https://docs.google.com/*',
          'https://*.googleusercontent.com/*',
        ],
        allFrames: true,
        runAt: 'document_end',
      },
    ],
  },
};

export const SECTION_KEYS = Object.keys(SECTIONS) as SectionKey[];

/**
 * On means the user left it on and Chrome still allows it. Nothing saved yet follows the permission.
 * In: saved { docs: false }, granted all true. Out: { docs: false, sheets: true, drive: true }.
 */
export function sectionStates(
  saved: Partial<SectionStates> | undefined,
  granted: SectionStates
): SectionStates {
  const on = (key: SectionKey) => granted[key] && (saved?.[key] ?? true);
  return { docs: on('docs'), sheets: on('sheets'), drive: on('drive') };
}

/**
 * Sites to give back when a section is turned off, keeping what the others still need.
 * In: 'drive' while docs is on. Out: the Drive sites without 'https://docs.google.com/*'.
 */
export function originsToRemove(key: SectionKey, states: SectionStates): string[] {
  const keepDocs = key === 'drive' && (states.docs || states.sheets);
  return SECTIONS[key].origins.filter(
    (origin) => !(keepDocs && origin === 'https://docs.google.com/*')
  );
}

export async function loadSectionStates(): Promise<SectionStates> {
  const granted = {} as SectionStates;
  for (const key of SECTION_KEYS) {
    granted[key] = await chrome.permissions.contains({ origins: SECTIONS[key].origins });
  }
  const stored = await chrome.storage.local.get(['pageSections']);
  return sectionStates(stored.pageSections as Partial<SectionStates> | undefined, granted);
}
