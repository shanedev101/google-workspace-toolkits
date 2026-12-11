/** Helpers for the image builders: browser, fonts, and lines of text that must not wrap. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../..', import.meta.url));

/** PLAYWRIGHT can point at an installed copy, as a file address of its index.mjs. */
export const { chromium } = await import(process.env.PLAYWRIGHT || '@playwright/test');

const font = (name) =>
  `data:font/woff2;base64,${readFileSync(`${root}/src/sidepanel/fonts/${name}.woff2`).toString('base64')}`;

export const FONT_CSS = [400, 500, 600]
  .map(
    (w) => `
@font-face{font-family:BVP;font-weight:${w};src:url(${font(`be-vietnam-pro-latin-${w}-normal`)});unicode-range:U+0000-00FF,U+0131,U+2000-206F,U+20AC}
@font-face{font-family:BVP;font-weight:${w};src:url(${font(`be-vietnam-pro-vietnamese-${w}-normal`)});unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0323,U+1EA0-1EF9,U+20AB}`
  )
  .join('');

/**
 * Promo text is broken into lines by hand, so no phrase is split.
 * In: ['Xem Markdown', 'trong Drive']. Out: one unwrappable span per line.
 */
export const lines = (list) =>
  list.map((text) => `<span class="line" style="display:block;white-space:nowrap">${text}</span>`).join('');

export const page = (w, h, body, style = '') =>
  `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:BVP,Arial,sans-serif;${style}"><style>${FONT_CSS}</style>${body}</body></html>`;

export const png = (buffer) => `data:image/png;base64,${buffer.toString('base64')}`;

/** Writes the page as an image, and throws if a line of text runs past the margin. */
export async function shoot(browser, html, width, height, path) {
  const tab = await browser.newPage({ viewport: { width, height } });
  await tab.setContent(html);
  await tab.evaluate(() => document.fonts.ready);
  const bad = await tab.evaluate(() =>
    [...document.querySelectorAll('.line')]
      .filter((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = range.getBoundingClientRect();
        return box.left < 12 || box.right > innerWidth - 12;
      })
      .map((el) => el.textContent)
  );
  if (bad.length) throw new Error(`${path}: text does not fit: ${bad.join(' | ')}`);
  await tab.screenshot({ path });
  await tab.close();
}
