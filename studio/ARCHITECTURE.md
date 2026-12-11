# Kiến trúc

Chrome Manifest V3, TypeScript, Vite. `scripts/build.js` dựng pane và từng content script vào `dist/`.

## Các phần

| Thư mục | Việc |
| --- | --- |
| `src/sidepanel/` | Bảng bên cạnh: `file/`, `convert/`, `preview/`, `settings/` ứng với bốn tab |
| `src/content/drive`, `docs`, `sheets` | Nút và khung xem trước trên trang Google |
| `src/content/shared/` | Nhận diện Markdown, thẻ tự động, phím Esc, chữ hai ngôn ngữ |
| `src/renderer/` | Markdown, công thức (KaTeX), sơ đồ (Mermaid) |
| `src/background/` | Đăng ký content script, tải tệp Drive |
| `src/shared/sections.ts` | Ba công tắc Docs, Sheets, Drive: quyền, script, trạng thái |
| `_locales/` | Tên và mô tả trên store |

## Quyền

| Quyền | Dùng để |
| --- | --- |
| `storage` | Lưu cài đặt |
| `sidePanel` | Mở bảng bên cạnh |
| `scripting` | Gắn nút vào trang người dùng đã bật |
| `tabs` | Biết tệp Google đang mở |
| `clipboardRead`, `clipboardWrite` | Nút Dán và Sao chép |
| Quyền trang (tuỳ chọn) | Chỉ xin khi người dùng bật hoặc bấm nhập tệp |

Quyền của Drive gồm `docs.google.com/*` nên bao luôn Docs và Sheets. Vì vậy trạng thái công tắc lưu trong `pageSections`, không suy từ quyền.

## Dữ liệu lưu trên máy (`chrome.storage.local`)

| Khoá | Nội dung |
| --- | --- |
| `language`, `themeMode`, `panelTab` | Ngôn ngữ, giao diện, tab đang mở |
| `pageSections`, `autoPreview` | Trang nào bật, tự động xem trước |
| `sheetsBtnPosition`, `driveBtnPosition` | Vị trí nút |
| `tableFormat`, `previewDraft` | Định dạng bảng, bản nháp tab Soạn |
| `recentFiles` | Tối đa 6 tệp gần đây (tên và link) |

## Kiểm thử

`npm test` chạy các hàm thuần trong `tests/`. Phần giao diện trên Google phải thử tay trên trang thật.
