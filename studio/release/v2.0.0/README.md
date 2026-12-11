# Phát hành Kitpane 2.0.0

Làm theo [RELEASE_GUIDE.md](RELEASE_GUIDE.md) để đăng store và [YOUTUBE.md](YOUTUBE.md) để đăng video. Hai bảng dưới cho biết mỗi thị trường dùng file nào.

## Bảng tiếng Việt (VI)

| Cần gì | File | Dùng ở đâu | Kích thước |
| --- | --- | --- | --- |
| Mô tả chi tiết (đã gồm phần có gì mới) | [vi/store.md](vi/store.md) | Chrome Web Store, ngôn ngữ Tiếng Việt | - |
| 5 ảnh chụp màn hình | `../../brand/store/vi/screenshot-1.png` đến `screenshot-5.png` | Chrome Web Store | 1280x800 |
| Ô quảng bá nhỏ | `../../brand/store/vi/promo-tile.png` | Chrome Web Store | 440x280 |
| Ảnh marquee | `../../brand/store/vi/marquee.png` | Chrome Web Store | 1400x560 |
| Bài đăng | [vi/posts.md](vi/posts.md) | Facebook, X, TikTok, YouTube | - |
| Avatar | `vi/images/avatar-1024.png` | Mọi kênh | 1024x1024 |
| Banner X | `vi/images/banner-x-1500x500.png` | X | 1500x500 |
| Ảnh bìa Facebook | `vi/images/cover-facebook-1640x624.png` | Facebook | 1640x624 |
| Banner YouTube | `vi/images/banner-youtube-2560x1440.png` | YouTube | 2560x1440 |
| Thumbnail | `vi/images/thumbnail-youtube-1280x720.png` | YouTube | 1280x720 |
| Ảnh bài đăng | `vi/images/post-1080x1080.png` | Facebook, X | 1080x1080 |
| Ảnh story | `vi/images/story-1080x1920.png` | Story | 1080x1920 |
| Clip dọc | `vi/video/kitpane-9x16.mp4` | TikTok, Reels, Shorts | 1080x1920, 20 giây |
| Clip ngang | `vi/video/kitpane-16x9.mp4` | YouTube | 1920x1080, 20 giây |

## Bảng tiếng Anh (EN)

| Item | File | Where it goes | Size |
| --- | --- | --- | --- |
| Detailed description (includes what's new) | [en/store.md](en/store.md) | Chrome Web Store, default listing | - |
| 5 screenshots | `../../brand/store/en/screenshot-1.png` to `screenshot-5.png` | Chrome Web Store | 1280x800 |
| Small promo tile | `../../brand/store/en/promo-tile.png` | Chrome Web Store | 440x280 |
| Marquee | `../../brand/store/en/marquee.png` | Chrome Web Store | 1400x560 |
| Posts | [en/posts.md](en/posts.md) | X, LinkedIn, TikTok, YouTube, Product Hunt | - |
| Avatar | `en/images/avatar-1024.png` | Every channel | 1024x1024 |
| X banner | `en/images/banner-x-1500x500.png` | X | 1500x500 |
| Facebook cover | `en/images/cover-facebook-1640x624.png` | Facebook | 1640x624 |
| YouTube banner | `en/images/banner-youtube-2560x1440.png` | YouTube | 2560x1440 |
| Thumbnail | `en/images/thumbnail-youtube-1280x720.png` | YouTube | 1280x720 |
| Post image | `en/images/post-1080x1080.png` | X, LinkedIn | 1080x1080 |
| Story image | `en/images/story-1080x1920.png` | Stories | 1080x1920 |
| Vertical clip | `en/video/kitpane-9x16.mp4` | TikTok, Reels, Shorts | 1080x1920, 20 s |
| Wide clip | `en/video/kitpane-16x9.mp4` | YouTube, store video link | 1920x1080, 20 s |

## Dựng lại ảnh và clip

Chạy từ gốc repo, cần Playwright và ffmpeg. Nếu repo chưa cài Playwright, đặt biến `PLAYWRIGHT` trỏ tới file `@playwright/test/index.mjs` đã cài ở nơi khác. File mp4 không commit vào git.

```bash
npm run build
node studio/brand/store.mjs
npm run build
node studio/release/v2.0.0/images.mjs
node studio/release/v2.0.0/video.mjs
```
