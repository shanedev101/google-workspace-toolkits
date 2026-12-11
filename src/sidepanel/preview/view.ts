/** The "Write" tab: Markdown editor with live preview. */
import { createShadowContainer } from '../../content/shared/shadow-ui';
import { renderDiagrams } from '../../renderer/diagram';
import { renderMarkdown } from '../../renderer/markdown';
import { onLanguage, t } from '../i18n';
import { byId, pasteInto, setText, toast } from '../ui';
import { toDocsHtml } from './docsHtml';

export function setupWriteTab(isDark: () => boolean): () => void {
  const input = byId<HTMLTextAreaElement>('write-input');
  const { container, shadowRoot } = createShadowContainer('write-preview-host');
  container.style.zIndex = 'auto';
  const body = document.createElement('div');
  body.className = 'markdown-body';
  // The panel is narrow, so the page margins of the full previews are too wide here.
  const compact = document.createElement('style');
  compact.textContent =
    '.markdown-body { padding: 16px; font-size: 14px; } .markdown-body > :first-child { margin-top: 0; }';
  shadowRoot.append(compact, body);
  byId('write-preview').appendChild(container);

  const count = () => {
    const text = input.value.trim();
    byId('write-count').textContent = text
      ? t('wordCount', { words: text.split(/\s+/).length, chars: text.length })
      : '';
    byId('write-preview').hidden = !text;
    byId<HTMLButtonElement>('write-copy-docs').disabled = !text;
    byId<HTMLButtonElement>('write-download').disabled = !text;
  };

  const render = () => {
    container.classList.toggle('dark', isDark());
    body.innerHTML = renderMarkdown(input.value);
    renderDiagrams(body, isDark());
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener('input', () => {
    count();
    clearTimeout(timer);
    timer = setTimeout(() => {
      render();
      chrome.storage.local.set({ previewDraft: input.value });
    }, 300);
  });

  byId('write-paste').addEventListener('click', () => pasteInto(input));
  byId('write-copy-docs').addEventListener('click', async () => {
    try {
      const html = new Blob([toDocsHtml(input.value)], { type: 'text/html' });
      const plain = new Blob([input.value], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/html': html, 'text/plain': plain }),
      ]);
      toast(t('copiedForDocs'));
    } catch {
      toast(t('copyFailed'));
    }
  });
  byId('write-download').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([input.value], { type: 'text/markdown' }));
    link.download = 'note.md';
    link.click();
    URL.revokeObjectURL(link.href);
  });

  chrome.storage.local.get(['previewDraft']).then((stored) => {
    if (stored.previewDraft && !input.value) setText(input, stored.previewDraft as string);
  });
  onLanguage(count);
  return render;
}
