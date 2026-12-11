/**
 * Background service worker for Workspace Toolkit for Google.
 *
 * Responsibilities:
 * - Opens the side panel when the extension icon is clicked.
 * - Registers and unregisters content scripts based on the user's enabled
 *   integrations and the permissions that have been granted.
 * - Downloads Drive files for the Markdown preview.
 */
import { fetchDriveFile } from './driveFile';

chrome.runtime.onInstalled.addListener(() => {
  console.log('Workspace Toolkit for Google Chrome Extension Installed.');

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

// Sync registered content scripts on background startup
async function syncContentScriptRegistrations() {
  const SECTIONS = {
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

  for (const [key, config] of Object.entries(SECTIONS)) {
    try {
      const hasPermission = await chrome.permissions.contains({
        origins: config.origins,
      });

      const scriptIds = config.scripts.map((s) => s.id);

      if (hasPermission) {
        // Unregister first to avoid duplicates
        try {
          await chrome.scripting.unregisterContentScripts({ ids: scriptIds });
        } catch (e) {
          // Ignore
        }
        // Register script
        await chrome.scripting.registerContentScripts(
          config.scripts as chrome.scripting.RegisteredContentScript[]
        );
        console.log(`[Background] Registered content scripts for ${key}`);
      } else {
        // Unregister script if permission is not granted
        try {
          await chrome.scripting.unregisterContentScripts({ ids: scriptIds });
        } catch (e) {
          // Ignore
        }
      }
    } catch (err) {
      console.error(`[Background] Failed to sync scripts for ${key}:`, err);
    }
  }
}

syncContentScriptRegistrations();
