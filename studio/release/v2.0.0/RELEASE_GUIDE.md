# Hướng dẫn đăng lên Chrome Web Store

## 1. Đóng gói

Phiên bản hiện tại là `2.0.0` (trong `manifest.json` và `package.json`).

```bash
npm test
npm run lint
npm run pack
```

File cần tải lên là `google-ws-toolkits-v2.0.0.zip` ở gốc repo.

## 2. Tạo mục trên store

Mở https://chrome.google.com/webstore/devconsole, bấm **New item** (hoặc mở mục đã có), tải file zip lên.

## 3. Tab Store listing

| Ô | Điền gì |
| --- | --- |
| Description | khối "Detailed description" trong `en/store.md`; đổi sang tiếng Việt thì dán từ `vi/store.md` |
| Category | `Productivity > Tools` |
| Language | `English` |
| Store icon | `assets/icon_128.png` |
| Screenshots | 5 ảnh trong `studio/brand/store/en/` (tiếng Việt: thư mục `vi/`) |
| Small promo tile | `studio/brand/store/en/promo-tile.png` |
| Marquee promo tile | `studio/brand/store/en/marquee.png` |
| Global promo video | link YouTube của clip ngang tiếng Anh, cách đăng ở [YOUTUBE.md](YOUTUBE.md) (có thể để trống) |
| Homepage URL | `https://github.com/shanedev101/google-workspace-toolkits` |
| Support URL | `https://github.com/shanedev101/google-workspace-toolkits/issues` |
| Mature content | tắt |

## 4. Tab Privacy

Single purpose:

```text
Preview and convert Markdown, tables and file links while working in Google Drive, Docs and Sheets.
```

Lý do cho từng quyền:

| Quyền | Dán vào |
| --- | --- |
| `storage` | `Saves the user's settings, the draft in the Write tab and up to six recently opened files, on the device only.` |
| `sidePanel` | `The tools of the extension are shown in the Chrome side panel.` |
| `scripting` | `Adds the preview button to Google Docs, Sheets and Drive only after the user turns that site on.` |
| `tabs` | `Reads the address and title of the current tab so the side panel can show actions for the open Google file.` |
| `clipboardRead` | `Reads the clipboard only when the user presses Paste in the side panel.` |
| `clipboardWrite` | `Copies links, converted tables and formatted text when the user presses a copy button.` |
| Host permission | `All site access is optional and requested when the user turns it on. drive.google.com, drive.usercontent.google.com and googleusercontent.com are used to read and preview Markdown files. docs.google.com is used to preview selected text in Docs and cells in Sheets, and to export the open file when the user asks. No data leaves the device.` |

- **Remote code:** chọn `No, I am not using remote code`.
- **Data usage:** không tick mục nào, tick cả ba ô cam kết ở dưới.
- **Privacy policy URL:** `https://github.com/shanedev101/google-workspace-toolkits/blob/main/PRIVACY.md` (cần push bản `PRIVACY.md` mới lên `main` trước).

## 5. Tab Distribution

Visibility `Public`, tất cả quốc gia, miễn phí.

## 6. Gửi duyệt

Bấm **Submit for review**. Cảnh báo "in-depth review" do Host Permission là bình thường.

## 7. Sau khi được duyệt

Thay `LINK` trong hai file `posts.md` bằng link store rồi đăng.
