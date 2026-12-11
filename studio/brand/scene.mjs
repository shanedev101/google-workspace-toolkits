/** Made-up content for the images, in vi and en. No real file, account or name is used. */
export const COPY = {
  vi: {
    captions: [
      'Công thức và sơ đồ trong tệp .md hiện thành hình, không còn là mã',
      'Chọn một ô trong Sheets là thấy ngay bản đã định dạng',
      'Link sạch, link tạo bản sao, tải PDF và Word chỉ với một lần bấm',
      'Dán bảng vào, lấy ra Markdown, CSV hoặc JSON',
      'Soạn Markdown rồi dán vào Docs, giữ nguyên định dạng',
    ],
    short: [
      ['Công thức, sơ đồ', 'hiện thành hình'],
      ['Chọn ô là thấy', 'bản đã định dạng'],
      ['Link và file tải', 'chỉ một lần bấm'],
      ['Đổi bảng sang', 'Markdown, CSV, JSON'],
      ['Soạn Markdown,', 'dán vào Docs'],
    ],
    before: 'Tệp gốc',
    after: 'Với Kitpane',
    head: ['Bộ công cụ cho', 'Drive, Docs và Sheets'],
    sub: ['Xem Markdown và công thức, đổi bảng, lấy link.', 'Mọi thứ chạy trên máy bạn.'],
    tile: ['Bộ công cụ cho', 'Drive, Docs, Sheets'],
    foot: ['Tiện ích Chrome. Mã nguồn mở. Không thu thập dữ liệu.'],
    docTitle: 'Kế hoạch ra mắt',
    sheetTitle: 'Doanh thu quý 3',
    table: [['Tháng', 'Doanh thu', 'Tăng'], ['Bảy', '12500', '5%'], ['Tám', '14200', '12%'], ['Chín', '19000', '33%']],
    report: `## Doanh thu quý 3

Tổng doanh thu tính theo công thức:

$$T = \\sum_{i=1}^{n} p_i \\times q_i$$

| Tháng | Doanh thu | Tăng |
|---|---|---|
| Bảy | 12.500 | +5% |
| Tám | 14.200 | +12% |
| Chín | 19.000 | +33% |`,
    file: `## Quy trình phát hành

Thời gian chờ trung bình:

$$W = \\frac{1}{\\mu - \\lambda}$$

\`\`\`mermaid
graph TD
  A[Viết mã] --> B[Kiểm thử]
  B --> C{Đạt chưa?}
  C -->|Rồi| D[Phát hành]
  C -->|Chưa| A
\`\`\``,
    note: `## Họp tuần

**Quyết định:** ra mắt vào thứ Sáu.

- [x] Chốt giao diện
- [ ] Viết hướng dẫn

| Việc | Hạn |
|---|---|
| Ảnh giới thiệu | Thứ Tư |
| Bài đăng | Thứ Năm |`,
  },
  en: {
    captions: [
      'Math and diagrams in your .md files, drawn instead of shown as code',
      'Pick a cell in Sheets and see it formatted right away',
      'Clean links, make-a-copy links, PDF and Word in one click',
      'Paste a table, get Markdown, CSV or JSON',
      'Write Markdown, paste into Docs and keep the formatting',
    ],
    short: [
      ['Math and diagrams,', 'drawn for you'],
      ['Pick a cell,', 'see it formatted'],
      ['Links and downloads', 'in one click'],
      ['Turn tables into', 'Markdown, CSV, JSON'],
      ['Write Markdown,', 'paste into Docs'],
    ],
    before: 'The file',
    after: 'With Kitpane',
    head: ['A toolkit for', 'Drive, Docs and Sheets'],
    sub: ['Preview Markdown and math, convert tables, copy links.', 'Everything runs on your device.'],
    tile: ['A toolkit for', 'Drive, Docs, Sheets'],
    foot: ['Chrome extension. Open source. No data collection.'],
    docTitle: 'Launch plan',
    sheetTitle: 'Q3 revenue',
    table: [['Month', 'Revenue', 'Growth'], ['Jul', '12500', '5%'], ['Aug', '14200', '12%'], ['Sep', '19000', '33%']],
    report: `## Q3 revenue

Total revenue follows this formula:

$$T = \\sum_{i=1}^{n} p_i \\times q_i$$

| Month | Revenue | Growth |
|---|---|---|
| Jul | $12,500 | +5% |
| Aug | $14,200 | +12% |
| Sep | $19,000 | +33% |`,
    file: `## Release flow

Average waiting time:

$$W = \\frac{1}{\\mu - \\lambda}$$

\`\`\`mermaid
graph TD
  A[Write code] --> B[Test]
  B --> C{Passed?}
  C -->|Yes| D[Release]
  C -->|No| A
\`\`\``,
    note: `## Weekly meeting

**Decision:** we launch on Friday.

- [x] Final design
- [ ] Write the guide

| Task | Due |
|---|---|
| Promo images | Wednesday |
| Announcement | Thursday |`,
  },
};

const cellStyle = 'border-right:1px solid #d3dae1;border-bottom:1px solid #d3dae1;height:28px;padding:0 8px;font-size:13px;white-space:nowrap;overflow:hidden';

/** A plain spreadsheet with the two elements the content script reads. */
export function sheetPage(c) {
  const rows = Array.from({ length: 22 }, (_, r) => {
    const data = c.table[r] || [];
    const note = r === 6 ? c.report.split('\n')[0] : '';
    const cells = [data[0], data[1], data[2], '', ''].map(
      (v, i) => `<div style="${cellStyle};${r === 6 && i === 0 ? 'outline:2px solid #2e4256;outline-offset:-2px' : ''}">${(i === 0 && note) || v || ''}</div>`
    );
    return `<div style="display:grid;grid-template-columns:40px repeat(5,1fr)"><div style="${cellStyle};background:#f1f3f5;color:#5b6b7a">${r + 1}</div>${cells.join('')}</div>`;
  }).join('');
  return `<!doctype html><title>${c.sheetTitle} - Google Sheets</title><body style="margin:0;font-family:Arial;color:#131b23">
  <div style="padding:12px 16px;font-size:17px">${c.sheetTitle}</div>
  <div style="display:flex;gap:8px;padding:6px 16px;border-block:1px solid #d3dae1;font-size:13px;height:20px;overflow:hidden">
    <input id="t-name-box" value="A7" style="width:48px;border:0"><span style="color:#5b6b7a">fx</span><div id="t-formula-bar-input"></div></div>
  <div style="display:grid;grid-template-columns:40px repeat(5,1fr);background:#f1f3f5">${['', 'A', 'B', 'C', 'D', 'E'].map((l) => `<div style="${cellStyle};text-align:center;line-height:28px;color:#5b6b7a">${l}</div>`).join('')}</div>
  ${rows}</body>`;
}

/** A plain document page. */
export const docPage = (title, body) => `<!doctype html><body style="margin:0;font-family:Arial;color:#131b23;background:#f1f3f5">
<div style="padding:14px 24px;background:#fff;border-bottom:1px solid #d3dae1;font-size:17px">${title}</div>
<div style="margin:24px auto;width:660px;min-height:700px;background:#fff;border:1px solid #d3dae1;padding:48px 56px;box-sizing:border-box;font-size:15px;line-height:1.6">${body}</div></body>`;
