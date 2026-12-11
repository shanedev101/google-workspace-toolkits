/**
 * Text of the buttons and previews on Google pages, in the language chosen in
 * the side panel (the browser language until one is chosen).
 */
const vi = {
  previewMarkdown: 'Xem trước Markdown',
  showOriginal: 'Xem bản gốc',
  markdownCell: 'Xem ô Markdown',
  cellTitle: 'Nội dung ô',
  selectionTitle: 'Đoạn đang chọn',
  cardTitle: 'Xem trước Markdown',
  closePreview: 'Đóng xem trước',
  renderError: 'Không hiển thị được Markdown',
  readError: '# Không đọc được tệp\nTải lại trang rồi thử lại.',
  screenReaderHint:
    '**Cần bật một cài đặt của Docs**\n\nBật một lần: **Công cụ > Hỗ trợ tiếp cận > Bật hỗ trợ trình đọc màn hình**, rồi bấm OK.\n\nTrong lúc đó, hãy dùng nút **Xem trước Markdown**.',
  setupTitle: 'Cần cài đặt Google Docs',
  setupSubtitle: 'Làm một lần để xem trước đoạn đang chọn.',
  setupBody:
    'Google Docs vẽ chữ theo cách riêng nên tiện ích không đọc được đoạn bạn bôi đen. Bật hỗ trợ trình đọc màn hình thì Docs mới cho đọc.',
  setupHeading: 'Bật hỗ trợ trình đọc màn hình:',
  setupStep1: 'Mở menu <strong>Công cụ</strong>.',
  setupStep2: 'Chọn <strong>Hỗ trợ tiếp cận</strong>.',
  setupStep3: 'Đánh dấu <strong>Bật hỗ trợ trình đọc màn hình</strong>.',
  setupStep4: 'Bấm <strong>OK</strong>.',
  setupNote: 'Đây là cài đặt của tài khoản Google, chỉ cần làm một lần.',
};

export type ContentKey = keyof typeof vi;

const en: Record<ContentKey, string> = {
  previewMarkdown: 'Preview Markdown',
  showOriginal: 'Show original',
  markdownCell: 'Markdown cell',
  cellTitle: 'Cell preview',
  selectionTitle: 'Selection preview',
  cardTitle: 'Markdown preview',
  closePreview: 'Close preview',
  renderError: 'Could not render the Markdown',
  readError: '# Could not read this file\nReload the page and try again.',
  screenReaderHint:
    '**Auto preview needs one Docs setting**\n\nTurn it on once: **Tools > Accessibility > Turn on screen reader support**, then OK.\n\nUntil then, use the **Preview Markdown** button.',
  setupTitle: 'Google Docs setup needed',
  setupSubtitle: 'One time setting to preview selections.',
  setupBody:
    'Google Docs draws text in its own way, so extensions cannot read what you highlight. Screen reader support makes Docs expose the selection.',
  setupHeading: 'Turn on screen reader support:',
  setupStep1: 'Open the <strong>Tools</strong> menu.',
  setupStep2: 'Choose <strong>Accessibility</strong>.',
  setupStep3: 'Check <strong>Turn on screen reader support</strong>.',
  setupStep4: 'Click <strong>OK</strong>.',
  setupNote: 'This is a Google account setting. You only need to do it once.',
};

let language = navigator.language.startsWith('vi') ? 'vi' : 'en';

export function tr(key: ContentKey): string {
  return (language === 'vi' ? vi : en)[key];
}

/** A label that follows the language switch while it stays on the page. */
export function label(key: ContentKey): string {
  return `<span data-wt-text="${key}">${tr(key)}</span>`;
}

function apply(next: unknown): void {
  if (next !== 'vi' && next !== 'en') return;
  language = next;
  document.querySelectorAll<HTMLElement>('[data-wt-text]').forEach((el) => {
    el.textContent = tr(el.dataset.wtText as ContentKey);
  });
}

if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get(['language'], (stored) => apply(stored.language));
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.language) apply(changes.language.newValue);
  });
}
