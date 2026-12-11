/**
 * Builds a silent clip per language, wide and vertical: title, the five screenshots, end card.
 * Needs ffmpeg. Run after the two image builders: node studio/release/v2.0.0/video.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { COLOURS, mark, svgUri } from '../../brand/mark.mjs';
import { COPY } from '../../brand/scene.mjs';
import { chromium, lines, page, png, root, shoot } from '../../brand/shared.mjs';

const { NAVY, FOG, SILVER } = COLOURS;
const SECONDS = 3.2;
const FADE = 0.4;

const card = (c, w, h, text) =>
  page(w, h, `<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center">
    <img src="${svgUri(mark({ tile: FOG, ink: NAVY }))}" width="180" height="180">
    <div style="font-size:${w > h ? 72 : 66}px;font-weight:600;line-height:1.35">${lines(c.head)}</div>
    <div style="font-size:${w > h ? 34 : 30}px;color:${SILVER}">${lines(text)}</div></div>`, `background:${NAVY};color:${FOG}`);

/** The part of each screenshot worth reading on a phone: left, top, width, height. */
const PANEL = [860, 80, 396, 696];
const FOCUS = [[600, 80, 656, 696], [446, 352, 380, 374], PANEL, PANEL, PANEL];

const wide = (shot) =>
  page(1920, 1080, `<img src="${shot}" style="position:absolute;left:96px;top:0;width:1728px;height:1080px">`, 'background:#f1f3f5');

/** Big text on top, and the focused part of the screenshot as large as it fits. */
const tall = (shot, text, [x, y, w, h]) => {
  const scale = Math.min(960 / w, 1300 / h);
  return page(1080, 1920, `<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:72px">
    <div style="font-size:76px;font-weight:600;line-height:1.3;text-align:center;color:${NAVY}">${lines(text)}</div>
    <div style="position:relative;overflow:hidden;width:${w * scale}px;height:${h * scale}px;border-radius:20px">
      <img src="${shot}" style="position:absolute;left:${-x * scale}px;top:${-y * scale}px;width:${1280 * scale}px"></div></div>`, 'background:#f1f3f5');
};

const browser = await chromium.launch();
for (const lang of ['vi', 'en']) {
  const c = COPY[lang];
  const out = join(root, 'studio/release/v2.0.0', lang, 'video');
  mkdirSync(out, { recursive: true });
  for (const [name, w, h] of [['16x9', 1920, 1080], ['9x16', 1080, 1920]]) {
    const work = mkdtempSync(join(tmpdir(), 'wt-clip-'));
    const pages = [card(c, w, h, c.sub)];
    for (let i = 1; i <= 5; i++) {
      const shot = png(readFileSync(join(root, `studio/brand/store/${lang}/screenshot-${i}.png`)));
      pages.push(w > h ? wide(shot) : tall(shot, c.short[i - 1], FOCUS[i - 1]));
    }
    pages.push(card(c, w, h, c.foot));
    const frames = pages.map((_, i) => join(work, `${i}.png`));
    for (const [i, html] of pages.entries()) await shoot(browser, html, w, h, frames[i]);

    const inputs = frames.flatMap((f) => ['-loop', '1', '-t', String(SECONDS), '-framerate', '30', '-i', f]);
    let last = '0:v';
    const filters = frames.slice(1).map((_, i) => {
      const next = `v${i + 1}`;
      const offset = ((i + 1) * (SECONDS - FADE)).toFixed(2);
      const filter = `[${last}][${i + 1}:v]xfade=transition=fade:duration=${FADE}:offset=${offset}[${next}]`;
      last = next;
      return filter;
    });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'),
      '-map', `[${last}]`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      join(out, `kitpane-${name}.mp4`)]);
    rmSync(work, { recursive: true, force: true });
  }
}
await browser.close();
console.log('clips built');
