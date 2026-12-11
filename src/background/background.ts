/**
 * Background service worker for Kitpane.
 *
 * Responsibilities:
 * - Opens the side panel when the extension icon is clicked.
 * - Registers and unregisters content scripts based on the user's enabled
 *   integrations and the permissions that have been granted.
 * - Downloads Drive files for the Markdown preview.
 */
import { fetchDriveFile } from './driveFile';
import { loadSectionStates, SECTION_KEYS, SECTIONS } from '../shared/sections';

chrome.runtime.onInstalled.addListener(() => {
  console.log('Kitpane Chrome Extension Installed.');

  // Set default settings
  chrome.storage.local.get(['themeMode'], (result: { themeMode?: string }) => {
    if (!result.themeMode) {
      chrome.storage.local.set({ themeMode: 'auto' }, () => {
        console.log('Default theme set to auto.');
      });
    }
  });

  // Enable Side Panel on extension icon click
  if (chrome.sidePanel) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
  }
});

// Content scripts cannot download Drive files themselves because of page CORS.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== 'GET_DRIVE_FILE' || sender.id !== chrome.runtime.id) return;
  fetchDriveFile(message.fileId, sender.url || '').then(sendResponse);
  return true;
});

// Sync registered content scripts on background startup. Chrome drops them on every update.
async function syncContentScriptRegistrations() {
  const states = await loadSectionStates();
  for (const key of SECTION_KEYS) {
    const { scripts } = SECTIONS[key];
    try {
      const ids = scripts.map((script) => script.id);
      await chrome.scripting.unregisterContentScripts({ ids }).catch(() => {});
      if (states[key]) await chrome.scripting.registerContentScripts(scripts);
    } catch (err) {
      console.error(`[Background] Failed to sync scripts for ${key}:`, err);
    }
  }
}

syncContentScriptRegistrations();
