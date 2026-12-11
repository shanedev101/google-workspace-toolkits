/**
 * Builds the channel images in vi and en: avatar, banners, thumbnail, post and story.
 * Run from the repository root after studio/brand/store.mjs: node studio/release/v2.0.0/images.mjs
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COLOURS, mark, svgUri } from '../../brand/mark.mjs';
import { COPY } from '../../brand/scene.mjs';
import { chromium, lines, page, png, root, shoot } from '../../brand/shared.mjs';

const { NAVY, FOG, SILVER } = COLOURS;
const MARK = svgUri(mark({ tile: FOG, ink: NAVY }));
const NAME = 'Kitpane';
const dark = (w, h, body) => page(w, h, body, `background:${NAVY};color:${FOG}`);

/** Mark, name and statement in one centred row, so platform crops keep it. */
const banner = (c, w, h, size) =>
  dark(w, h, `<div style="height:100%;display:flex;align-items:center;justify-content:center;gap:${size * 0.7}px">
    <img src="${MARK}" width="${size * 2.2}" height="${size * 2.2}">
    <div><div style="font-size:${size}px;font-weight:600;line-height:1.2">${NAME}</div>
    <div style="font-size:${size * 0.48}px;margin-top:${size * 0.2}px;line-height:1.4">${lines(c.head)}</div></div></div>`);

const post = (c, w, h, shot) =>
  dark(w, h, `<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding:0 56px;gap:${h > w ? 64 : 36}px">
    <div style="display:flex;align-items:center;gap:20px"><img src="${MARK}" width="72" height="72"><span style="font-size:36px;font-weight:600">${NAME}</span></div>
    <div style="font-size:${h > w ? 66 : 58}px;font-weight:600;line-height:1.3">${lines(c.head)}</div>
    <img src="${shot}" style="width:100%;border-radius:16px">
    <div style="font-size:27px;color:${SILVER}">${lines(c.foot)}</div></div>`);

const browser = await chromium.launch();
for (const lang of ['vi', 'en']) {
  const c = COPY[lang];
  const dir = join(root, 'studio/release/v2.0.0', lang, 'images');
  mkdirSync(dir, { recursive: true });
  const shot = png(readFileSync(join(root, 'studio/brand/store', lang, 'screenshot-2.png')));
  const make = (html, w, h, name) => shoot(browser, html, w, h, join(dir, name));

  // Square with the symbol well inside the circle that platforms crop to.
  await make(dark(1024, 1024, `<img src="${svgUri(mark({ round: 0 }))}" width="1024" height="1024">`), 1024, 1024, 'avatar-1024.png');
  await make(banner(c, 1500, 500, 80), 1500, 500, 'banner-x-1500x500.png');
  await make(banner(c, 1640, 624, 90), 1640, 624, 'cover-facebook-1640x624.png');
  // YouTube keeps only the central 1546x423 on small screens.
  await make(banner(c, 2560, 1440, 88), 2560, 1440, 'banner-youtube-2560x1440.png');
  await make(banner(c, 1280, 720, 84), 1280, 720, 'thumbnail-youtube-1280x720.png');
  await make(post(c, 1080, 1080, shot), 1080, 1080, 'post-1080x1080.png');
  await make(post(c, 1080, 1920, shot), 1080, 1920, 'story-1080x1920.png');
}
await browser.close();
console.log('release images built');
