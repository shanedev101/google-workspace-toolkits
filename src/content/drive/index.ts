import { label, tr } from '../shared/strings';
import { findPreviewHeader, findTextContainer } from './detect';
import { getRawText, requestTextFromIframes } from './rawText';
import { openPreviewOverlay } from './overlay';
import { closeOnEscape } from '../shared/escape';
import {
  getThemePreference,
  observeDOM,
  debounce,
  injectGlobalButtonStyles,
  isContextValid,
} from '../shared/utils';

let isDark = true;
getThemePreference((dark) => {
  isDark = dark;
  updateTheme();
  injectGlobalButtonStyles(isDark);
});

function updateTheme() {
  const container = document.getElementById('md-drive-preview-container');
  if (container && container.shadowRoot) {
    const root = container.shadowRoot.host as HTMLElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
}

let driveObservers: MutationObserver[] = [];
let retryInterval: ReturnType<typeof setInterval> | null = null;
let lastHeaderId: string | null = null;
let lastHeaderName: string | null = null;
let iframeRawText: string | null = null;

function cleanupOldContext() {
  if (retryInterval) {
    clearInterval(retryInterval);
    retryInterval = null;
  }
  driveObservers.forEach((obs) => obs.disconnect());
  driveObservers = [];
  const btn = document.getElementById('md-preview-toggle-btn');
  if (btn) btn.remove();
  const preview = document.getElementById('md-drive-preview-container');
  if (preview) preview.remove();
}

// Scans Google Drive preview modal to check if it's displaying a Markdown file.
function handlePreviewMutation() {
  if (!isContextValid()) {
    cleanupOldContext();
    return;
  }
  const headerInfo = findPreviewHeader();

  if (!headerInfo) {
    if (lastHeaderId !== null || lastHeaderName !== null) {
      console.log('[Workspace Toolkit for Google] Preview closed.');
      lastHeaderId = null;
      lastHeaderName = null;
      iframeRawText = null;
    }
    if (retryInterval) {
      clearInterval(retryInterval);
      retryInterval = null;
    }
    return;
  }

  const { fileName, fileId } = headerInfo;

  if (fileId !== lastHeaderId || fileName !== lastHeaderName) {
    console.log('[Workspace Toolkit for Google] Scanned for preview header:', headerInfo);

    // Clean up old elements from previous file preview if they exist
    const btn = document.getElementById('md-preview-toggle-btn');
    if (btn) btn.remove();
    const preview = document.getElementById('md-drive-preview-container');
    if (preview) preview.remove();

    // Clear any active polling from the previous file preview
    if (retryInterval) {
      clearInterval(retryInterval);
      retryInterval = null;
    }

    // Reset iframe raw text for the new file
    iframeRawText = null;

    lastHeaderId = fileId;
    lastHeaderName = fileName;
  }

  if (document.getElementById('md-preview-toggle-btn')) {
    return;
  }

  // Try to find the text container
  const textContainer = findTextContainer();

  if (textContainer) {
    if (retryInterval) {
      clearInterval(retryInterval);
      retryInterval = null;
    }
    injectPreviewToggle(textContainer as HTMLElement, fileId);
    return;
  }

  // If header is found but textContainer is not loaded yet, start polling
  if (!retryInterval) {
    console.log(
      '[Workspace Toolkit for Google] Header found but textContainer missing. Starting polling retry...'
    );
    let attempts = 0;
    retryInterval = setInterval(() => {
      attempts++;
      const container = findTextContainer();
      if (container) {
        clearInterval(retryInterval!);
        retryInterval = null;
        if (!document.getElementById('md-preview-toggle-btn')) {
          injectPreviewToggle(container as HTMLElement, fileId);
        }
      } else if (attempts > 30) {
        // 6 seconds maximum wait
        console.log('[Workspace Toolkit for Google] Polling retry timed out.');
        clearInterval(retryInterval!);
        retryInterval = null;
      }
    }, 200);
  }
}

function injectPreviewToggle(textContainer: HTMLElement, fileId: string | null) {
  // Create our glassmorphic action button.
  const button = document.createElement('button');
  button.id = 'md-preview-toggle-btn';
  button.className = 'glass-overlay-button';
  button.innerHTML = `<img src="${chrome.runtime.getURL('assets/icon_16.png')}" style="width: 16px; height: 16px; vertical-align: middle; margin-right: 6px;" /> ${label('previewMarkdown')}`;

  // Set premium glassmorphic inline styles to ensure it remains beautifully styled in the host DOM
  button.style.position = 'fixed';
  button.style.zIndex = '999999999'; // Lay on top of any other Google DOM structures

  // Apply position logic
  function applyPosition(pos: string) {
    button.style.top = 'auto';
    button.style.bottom = 'auto';
    button.style.left = 'auto';
    button.style.right = 'auto';
    const margin = '24px';
    if (pos === 'bottom-left') {
      button.style.bottom = margin;
      button.style.left = margin;
    } else if (pos === 'top-right') {
      button.style.top = margin;
      button.style.right = margin;
    } else if (pos === 'top-left') {
      button.style.top = margin;
      button.style.left = margin;
    } else {
      // default: bottom-right
      button.style.bottom = margin;
      button.style.right = margin;
    }
  }

  chrome.storage.local.get(['driveBtnPosition'], (res) => {
    if (!isContextValid() || chrome.runtime.lastError) return;
    applyPosition(res.driveBtnPosition || 'bottom-right');
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (!isContextValid()) return;
    if (changes.driveBtnPosition) {
      applyPosition((changes.driveBtnPosition.newValue as string) || 'bottom-right');
    }
  });

  // Inject into document body
  document.body.appendChild(button);

  // With auto preview on, a Markdown file opens rendered without a click.
  const isMarkdownFile = /[.](md|markdown)$/i.test(lastHeaderName || '');
  chrome.storage.local.get(['autoPreview'], (stored) => {
    if (stored.autoPreview && isMarkdownFile && button.isConnected) button.click();
  });

  // Request text from iframes immediately to avoid race condition
  requestTextFromIframes();

  let isPreviewMode = false;
  const originalDisplay = textContainer.style.display;

  button.addEventListener('click', async () => {
    isPreviewMode = !isPreviewMode;

    if (isPreviewMode) {
      button.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg> ' +
        label('showOriginal');

      button.disabled = true;
      const rawText = await getRawText(textContainer, fileId, () => iframeRawText);
      button.disabled = false;
      // The preview may have been closed or switched while the text loaded.
      if (!button.isConnected || !isPreviewMode) return;

      // Hide the native viewer
      textContainer.style.display = 'none';
      const closeWithEscape = () => {
        if (isPreviewMode) button.click();
      };
      const opened = openPreviewOverlay(rawText || tr('readError'), isDark);
      const overlay = document.getElementById('md-drive-preview-container');
      if (overlay) closeOnEscape(overlay, closeWithEscape);
      await opened;
    } else {
      button.innerHTML = `<img src="${chrome.runtime.getURL('assets/icon_16.png')}" style="width: 16px; height: 16px; vertical-align: middle; margin-right: 6px;" /> ${label('previewMarkdown')}`;

      // Restore native text viewer
      textContainer.style.display = originalDisplay;

      // Remove preview container
      const preview = document.getElementById('md-drive-preview-container');
      if (preview) preview.remove();
    }
  });
}

if (window.isMdDriveContextValid && window.isMdDriveContextValid()) {
  console.log('Workspace Toolkit for Google Drive: Valid instance already running.');
} else {
  console.log('Workspace Toolkit for Google Drive: Initializing...');
  cleanupOldContext();

  window.isMdDriveContextValid = () => isContextValid();
  window.mdDriveActive = true;

  const debouncedMutation = debounce(() => {
    if (!isContextValid()) {
      cleanupOldContext();
      return;
    }
    handlePreviewMutation();
  }, 300);

  const startObserving = () => {
    if (!isContextValid()) {
      cleanupOldContext();
      return;
    }
    if (driveObservers.length > 0) return;

    // Observer 1: Clean up buttons when preview is closed
    const cleanupObs = observeDOM(document.body, () => {
      if (!isContextValid()) {
        cleanupOldContext();
        return;
      }
      if (!window.mdDriveActive) return;
      const headerInfo = findPreviewHeader();
      if (!headerInfo) {
        if (retryInterval) {
          clearInterval(retryInterval);
          retryInterval = null;
        }
        const btn = document.getElementById('md-preview-toggle-btn');
        if (btn) btn.remove();
        const preview = document.getElementById('md-drive-preview-container');
        if (preview) preview.remove();
      }
    });

    // Observer 2: Watch for Drive preview modal opens
    const mainObs = observeDOM(document.body, () => {
      if (!isContextValid()) {
        cleanupOldContext();
        return;
      }
      if (window.mdDriveActive) {
        debouncedMutation();
      }
    });

    driveObservers.push(cleanupObs, mainObs);
    debouncedMutation();
  };

  const stopObserving = () => {
    cleanupOldContext();
  };

  chrome.runtime.onMessage.addListener((message) => {
    if (!isContextValid()) return;
    if (message.type === 'INTEGRATION_STATE_CHANGE' && message.section === 'drive') {
      window.mdDriveActive = message.enabled;
      if (message.enabled) {
        startObserving();
      } else {
        stopObserving();
      }
    }
  });

  // Start initially
  startObserving();
}

console.log('Workspace Toolkit for Google Drive Content Script Loaded Successfully.');

// -----------------------------------------------------------------------------
// CROSS-ORIGIN IFRAME RAW TEXT EXTRACTION SYSTEM (PARENT LISTENER)
// -----------------------------------------------------------------------------
function handleIframeMessage(event: MessageEvent) {
  if (!isContextValid()) {
    window.removeEventListener('message', handleIframeMessage);
    return;
  }
  let originHost = '';
  try {
    originHost = new URL(event.origin).hostname;
  } catch {
    return;
  }
  const trustedOrigin = /(^|\.)(google\.com|googleusercontent\.com)$/.test(originHost);
  if (
    trustedOrigin &&
    event.data &&
    event.data.type === 'WORKSPACE_TOOLKIT_FOR_GOOGLE_RAW_TEXT' &&
    typeof event.data.text === 'string'
  ) {
    iframeRawText = event.data.text;
    console.log(
      '[Workspace Toolkit for Google] Raw text received from iframe. Length:',
      iframeRawText?.length
    );
  }
}
window.addEventListener('message', handleIframeMessage);
