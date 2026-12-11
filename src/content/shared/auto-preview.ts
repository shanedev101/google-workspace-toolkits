/**
 * The small card that appears by itself when auto preview is on. It does not
 * cover the page or take focus, and it follows the current cell or selection.
 */
import { renderDiagrams } from '../../renderer/diagram';
import { renderMarkdown } from '../../renderer/markdown';
import { onKeyDown } from './escape';
import { createShadowContainer } from './shadow-ui';
import { label, tr } from './strings';
import { isContextValid } from './utils';

export const AUTO_CARD_ID = 'md-auto-preview';

/** Calls `changed` with the stored switch now and every time it is flipped. */
export function watchAutoPreview(changed: (on: boolean) => void): void {
  if (!isContextValid()) return;
  chrome.storage.local.get(['autoPreview'], (stored) => changed(!!stored.autoPreview));
  chrome.storage.onChanged.addListener((changes) => {
    if (isContextValid() && changes.autoPreview) changed(!!changes.autoPreview.newValue);
  });
}

export function createAutoPreview(isDark: () => boolean) {
  let shown = '';
  let dismissed = '';
  let stopKeys = () => {};

  const remove = () => {
    document.getElementById(AUTO_CARD_ID)?.remove();
    stopKeys();
    shown = '';
  };
  /** Closed by the person: stay closed until the text changes. */
  const dismiss = () => {
    const text = shown;
    remove();
    dismissed = text;
  };
  // Escape closes the card but still reaches the page, which may be editing a cell.
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') dismiss();
  }

  const show = (text: string) => {
    if (text === dismissed || (text === shown && document.getElementById(AUTO_CARD_ID))) return;
    remove();
    dismissed = '';
    shown = text;

    const { container, shadowRoot } = createShadowContainer(AUTO_CARD_ID);
    container.classList.toggle('dark', isDark());
    Object.assign(container.style, {
      position: 'fixed',
      right: '16px',
      bottom: '48px',
      width: 'min(380px, calc(100vw - 32px))',
      maxHeight: '55vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      background: 'var(--bg-primary)',
      border: '1px solid var(--border-color)',
      borderRadius: '12px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      zIndex: '999999998',
    });

    const style = document.createElement('style');
    style.textContent = `
      header { display: flex; justify-content: space-between; align-items: center;
        padding: 8px 12px; background: var(--bg-secondary); color: var(--text-primary);
        border-bottom: 1px solid var(--border-color); font: 600 13px system-ui, sans-serif; }
      header button { background: none; border: 0; color: var(--text-muted); cursor: pointer;
        font-size: 14px; padding: 4px; }
      .markdown-body { overflow: auto; padding: 12px 16px; font-size: 14px; }
      .markdown-body > :first-child { margin-top: 0; }
    `;
    const header = document.createElement('header');
    header.innerHTML = label('cardTitle');
    const close = document.createElement('button');
    close.textContent = '✕';
    close.setAttribute('aria-label', tr('closePreview'));
    close.addEventListener('click', dismiss);
    header.append(close);
    const body = document.createElement('div');
    body.className = 'markdown-body';
    body.innerHTML = renderMarkdown(text);

    shadowRoot.append(style, header, body);
    document.body.appendChild(container);
    stopKeys = onKeyDown(onKey);
    renderDiagrams(body, isDark());
  };

  /** The current text is no longer Markdown. */
  const hide = () => {
    remove();
    dismissed = '';
  };

  return { show, hide };
}
