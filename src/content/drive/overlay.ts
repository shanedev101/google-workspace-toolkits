import { tr } from '../shared/strings';
import { createShadowContainer } from '../shared/shadow-ui';
import { renderMarkdown } from '../../renderer/markdown';
import { renderDiagrams } from '../../renderer/diagram';

/** Shows the rendered Markdown in a panel over the Drive viewer. */
export async function openPreviewOverlay(rawText: string, isDark: boolean): Promise<void> {
  // Create and inject our beautiful Markdown Preview Shadow Container
  const { container, shadowRoot } = createShadowContainer('md-drive-preview-container');
  container.style.position = 'fixed'; // FIXED positioning ensures it overlays the modal perfectly
  container.style.top = '60px'; // Align nicely below header
  container.style.left = '10%';
  container.style.width = '80%';
  container.style.height = 'calc(100% - 120px)';
  container.style.overflow = 'hidden';
  container.style.borderRadius = '12px';
  container.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
  container.style.zIndex = '99999998'; // Lay on top of Drive preview backdrop

  // Explicitly allow mouse select and pointer events inside fixed preview container
  container.style.pointerEvents = 'auto';
  container.style.userSelect = 'text';
  container.style.setProperty('-webkit-user-select', 'text');

  // Enable keyboard focus for arrow/space/page key scrolling
  container.tabIndex = 0;
  container.style.outline = 'none';

  // Prevent Google Drive's global scroll lock from intercepting scroll inputs
  container.addEventListener(
    'wheel',
    (e) => {
      e.stopPropagation();
    },
    { passive: true }
  );

  container.addEventListener(
    'touchmove',
    (e) => {
      e.stopPropagation();
    },
    { passive: true }
  );

  container.addEventListener(
    'keydown',
    (e) => {
      const scrollKeys = [
        'Space',
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'Home',
        'End',
        ' ',
      ];
      if (scrollKeys.includes(e.code) || scrollKeys.includes(e.key)) {
        e.stopPropagation();
      }
    },
    { passive: true }
  );

  const mdBody = document.createElement('div');
  mdBody.className = 'markdown-body';
  mdBody.style.pointerEvents = 'auto';
  mdBody.style.userSelect = 'text';
  mdBody.style.setProperty('-webkit-user-select', 'text');
  mdBody.style.height = '100%';
  mdBody.style.overflowY = 'auto';
  mdBody.style.boxSizing = 'border-box';
  try {
    mdBody.innerHTML = renderMarkdown(rawText);
  } catch (err) {
    const errMessage = err instanceof Error ? err.message : String(err);
    mdBody.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px; background-color: rgba(255, 68, 68, 0.08); border: 1px solid #ff4444; border-radius: 8px; padding: 16px; margin: 16px 0; color: #ff4444;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
          <circle cx="12" cy="12" r="10" fill="rgba(255,68,68,0.2)"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <div>
          <div style="font-weight: 600; margin-bottom: 4px;">${tr('renderError')}</div>
          <div style="font-size: 13px; font-family: monospace; opacity: 0.9;">${errMessage}</div>
        </div>
      </div>
    `;
  }
  shadowRoot.appendChild(mdBody);

  // Insert directly into document body to prevent height collapse layouts!
  document.body.appendChild(container);

  // Apply initial theme
  container.classList.toggle('dark', isDark);

  // Async render diagrams (Mermaid)
  await renderDiagrams(mdBody, isDark);
}
