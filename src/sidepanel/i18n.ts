/** Interface strings, Vietnamese first. */
const vi = {
  tabFile: 'Tệp này',
  tabTable: 'Bảng',
  tabWrite: 'Soạn',
  tabSettings: 'Cài đặt',
  auto: 'Tự động xem trước',
  autoHelp: 'Chọn ô hoặc bôi đen Markdown là hiện',
  autoNeedsPage: 'Hãy bật Docs, Sheets hoặc Drive bên dưới.',
  kindDoc: 'Tài liệu Docs',
  kindSheet: 'Bảng tính Sheets',
  kindSlides: 'Bản trình bày Slides',
  kindFile: 'Tệp Drive',
  kindFolder: 'Thư mục Drive',
  copyLink: 'Sao chép liên kết',
  copyLinkHelp: 'Liên kết gọn, không kèm tham số thừa',
  copyMarkdown: 'Sao chép liên kết Markdown',
  copyMarkdownHelp: 'Dạng [tên tệp](liên kết)',
  makeCopy: 'Liên kết tạo bản sao',
  makeCopyHelp: 'Người nhận bấm vào là có bản riêng',
  previewLink: 'Liên kết chỉ xem',
  previewLinkHelp: 'Mở không có thanh công cụ, nhúng được',
  directLink: 'Liên kết tải thẳng',
  directLinkHelp: 'Bấm là tải, tệp cần được chia sẻ',
  pdf: 'Tải PDF',
  word: 'Tải Word',
  excel: 'Tải Excel',
  csv: 'Tải CSV của trang đang mở',
  pptx: 'Tải PowerPoint',
  markdown: 'Tải Markdown',
  present: 'Trình chiếu',
  importDoc: 'Xem trước với công thức và sơ đồ',
  importSheet: 'Đưa trang tính vào tab Bảng',
  importFile: 'Mở trong tab Soạn',
  importing: 'Đang đọc tệp',
  importFailed: 'Không đọc được tệp này. Tải lại trang rồi thử lại.',
  importDenied: 'Chưa được cấp quyền đọc tệp.',
  notText: 'Chỉ đọc được tệp .md, .txt, .csv và .json.',
  emptyTitle: 'Mở một tệp Google để bắt đầu',
  emptyBody: 'Liên kết, tải về và chuyển đổi của tệp đang mở sẽ hiện ở đây. Hoặc tạo tệp mới:',
  recent: 'Mở gần đây',
  clear: 'Xoá',
  copied: 'Đã sao chép',
  copyFailed: 'Không sao chép được. Hãy chọn chữ rồi nhấn Ctrl+C.',
  pasteFailed: 'Không đọc được bộ nhớ tạm. Hãy nhấn Ctrl+V vào ô.',
  tableIntro: 'Dán ô copy từ Sheets, bảng Markdown, CSV hoặc JSON, rồi chọn dạng cần lấy.',
  tableInput: 'Dữ liệu vào',
  tablePlaceholder: 'Chọn ô trong Sheets, nhấn Ctrl+C rồi Ctrl+V vào đây',
  tableSize: '{rows} dòng, {cols} cột',
  tableUnknown: 'Chưa nhận ra bảng. Cần ít nhất hai cột.',
  paste: 'Dán',
  copyResult: 'Sao chép kết quả',
  writeIntro: 'Viết Markdown, công thức $...$ và sơ đồ Mermaid. Bản nháp được lưu trên máy này.',
  writePlaceholder: '# Tiêu đề\n\nCông thức: $E = mc^2$',
  copyForDocs: 'Sao chép sang Docs',
  copiedForDocs: 'Đã sao chép. Dán vào Docs sẽ giữ định dạng.',
  downloadMd: 'Tải .md',
  wordCount: '{words} từ, {chars} ký tự',
  onPage: 'Nút xem trước trên trang',
  onPageNote: 'Bật cho nơi bạn dùng. Chrome sẽ hỏi quyền cho đúng trang đó.',
  docsHelp: 'Bôi đen Markdown để xem trước bên cạnh',
  sheetsHelp: 'Xem ô chứa Markdown dưới dạng đã định dạng',
  driveHelp: 'Xem tệp .md kèm công thức và sơ đồ',
  appearance: 'Hiển thị',
  language: 'Ngôn ngữ',
  theme: 'Giao diện',
  themeAuto: 'Theo máy',
  themeLight: 'Sáng',
  themeDark: 'Tối',
  sheetsButton: 'Vị trí nút trong Sheets',
  driveButton: 'Vị trí nút trong Drive',
  bottomRight: 'Dưới, bên phải',
  bottomLeft: 'Dưới, bên trái',
  topRight: 'Trên, bên phải',
  topLeft: 'Trên, bên trái',
  privacy: 'Mọi thứ được xử lý trên máy bạn. Không có máy chủ, không thu thập dữ liệu.',
};

export type TextKey = keyof typeof vi;

const en: Record<TextKey, string> = {
  tabFile: 'This file',
  tabTable: 'Tables',
  tabWrite: 'Write',
  tabSettings: 'Settings',
  auto: 'Auto preview',
  autoHelp: 'Select a cell or Markdown text and it shows',
  autoNeedsPage: 'Turn on Docs, Sheets or Drive below.',
  kindDoc: 'Google Doc',
  kindSheet: 'Google Sheet',
  kindSlides: 'Google Slides',
  kindFile: 'Drive file',
  kindFolder: 'Drive folder',
  copyLink: 'Copy link',
  copyLinkHelp: 'A clean link without extra parameters',
  copyMarkdown: 'Copy Markdown link',
  copyMarkdownHelp: 'As [file name](link)',
  makeCopy: 'Copy a "make a copy" link',
  makeCopyHelp: 'Whoever opens it gets their own copy',
  previewLink: 'Copy view only link',
  previewLinkHelp: 'Opens without toolbars, can be embedded',
  directLink: 'Copy direct download link',
  directLinkHelp: 'Downloads on click, the file must be shared',
  pdf: 'Download PDF',
  word: 'Download Word',
  excel: 'Download Excel',
  csv: 'Download this tab as CSV',
  pptx: 'Download PowerPoint',
  markdown: 'Download Markdown',
  present: 'Present',
  importDoc: 'Preview with math and diagrams',
  importSheet: 'Send this sheet to Tables',
  importFile: 'Open in Write',
  importing: 'Reading the file',
  importFailed: 'Could not read this file. Reload the page and try again.',
  importDenied: 'Permission to read the file was not granted.',
  notText: 'Only .md, .txt, .csv and .json files can be read.',
  emptyTitle: 'Open a Google file to start',
  emptyBody: 'Links, downloads and conversions for the open file appear here. Or create one:',
  recent: 'Recently opened',
  clear: 'Clear',
  copied: 'Copied',
  copyFailed: 'Could not copy. Select the text and press Ctrl+C.',
  pasteFailed: 'Could not read the clipboard. Press Ctrl+V in the box.',
  tableIntro: 'Paste cells from Sheets, a Markdown table, CSV or JSON, then pick the output.',
  tableInput: 'Input',
  tablePlaceholder: 'Select cells in Sheets, press Ctrl+C, then Ctrl+V here',
  tableSize: '{rows} rows, {cols} columns',
  tableUnknown: 'No table found yet. It needs at least two columns.',
  paste: 'Paste',
  copyResult: 'Copy result',
  writeIntro: 'Write Markdown, $...$ math and Mermaid diagrams. The draft is saved on this device.',
  writePlaceholder: '# Title\n\nMath: $E = mc^2$',
  copyForDocs: 'Copy for Docs',
  copiedForDocs: 'Copied. Paste into Docs to keep the formatting.',
  downloadMd: 'Download .md',
  wordCount: '{words} words, {chars} characters',
  onPage: 'Preview buttons on the page',
  onPageNote: 'Turn on where you need it. Chrome asks permission for that site only.',
  docsHelp: 'Select Markdown to preview it on the side',
  sheetsHelp: 'See a Markdown cell with its formatting',
  driveHelp: 'Preview .md files with math and diagrams',
  appearance: 'Appearance',
  language: 'Language',
  theme: 'Theme',
  themeAuto: 'Match device',
  themeLight: 'Light',
  themeDark: 'Dark',
  sheetsButton: 'Button position in Sheets',
  driveButton: 'Button position in Drive',
  bottomRight: 'Bottom right',
  bottomLeft: 'Bottom left',
  topRight: 'Top right',
  topLeft: 'Top left',
  privacy: 'Everything runs on your device. No server, no data collection.',
};

export type Language = 'vi' | 'en';
let language: Language = 'vi';
const listeners: (() => void)[] = [];

/** In: t('tableSize', { rows: 3, cols: 2 }). Out: '3 dòng, 2 cột'. */
export function t(key: TextKey, values: Record<string, string | number> = {}): string {
  const text = (language === 'vi' ? vi : en)[key];
  return text.replace(/\{(\w+)\}/g, (all, name) => String(values[name] ?? all));
}

/** Runs now and again whenever the language changes. */
export function onLanguage(render: () => void): void {
  listeners.push(render);
  render();
}

export function setLanguage(next: Language): void {
  language = next;
  document.documentElement.lang = next;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n as TextKey);
  });
  document.querySelectorAll<HTMLTextAreaElement>('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder as TextKey);
  });
  listeners.forEach((render) => render());
}
