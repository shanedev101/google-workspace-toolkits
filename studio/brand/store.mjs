/**
 * Builds the icons and the Chrome Web Store images from the built extension:
 * five 1280x800 screenshots, the 440x280 tile and the 1400x560 marquee, in vi and en.
 * Run from the repository root: npm run build && node studio/brand/store.mjs && npm run build
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { COLOURS, mark, svgUri } from './mark.mjs';
import { COPY, docPage, sheetPage } from './scene.mjs';
import { chromium, lines, page, png, root, shoot } from './shared.mjs';

const out = join(root, 'studio/brand/store');
const { NAVY, FOG, SILVER, LINE } = COLOURS;
const MARK = svgUri(mark());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
for (const [size, name] of [[16, 'icon_16'], [48, 'icon_48'], [128, 'icon_128'], [1024, 'icon']]) {
  const tab = await browser.newPage({ viewport: { width: size, height: size } });
  await tab.setContent(`<body style="margin:0"><img src="${MARK}" width="${size}" height="${size}" style="display:block">`);
  await tab.screenshot({ path: join(root, `assets/${name}.png`), omitBackground: true });
  await tab.close();
}

// A copy of the build that already has the site permissions, so no prompt gets in the way.
const ext = mkdtempSync(join(tmpdir(), 'wt-ext-'));
cpSync(join(root, 'dist'), ext, { recursive: true });
cpSync(join(root, 'assets'), join(ext, 'assets'), { recursive: true });
const manifest = JSON.parse(readFileSync(join(ext, 'manifest.json'), 'utf8'));
manifest.host_permissions = manifest.optional_host_permissions;
delete manifest.optional_host_permissions;
writeFileSync(join(ext, 'manifest.json'), JSON.stringify(manifest));

const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let sheetHtml = '';
await context.route('https://docs.google.com/**', (route) =>
  route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<meta charset="utf-8">${sheetHtml}` })
);
const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
const id = new URL(worker.url()).host;

/** The side panel as the user sees it, with the given saved settings and browser tab. */
async function panel(settings, fakeTab, act = async () => {}, width = 400, height = 696) {
  const tab = await context.newPage();
  await tab.setViewportSize({ width, height });
  await tab.addInitScript((fake) => {
    if (!window.chrome?.tabs || !fake) return;
    const real = chrome.tabs.query.bind(chrome.tabs);
    chrome.tabs.query = (q) => (q.active && q.currentWindow ? Promise.resolve([fake]) : real(q));
  }, fakeTab);
  const url = `chrome-extension://${id}/sidepanel.html`;
  await tab.goto(url);
  await tab.evaluate(async (s) => {
    await chrome.storage.local.clear();
    await chrome.storage.local.set(s);
  }, settings);
  await tab.reload();
  await tab.waitForFunction(() => document.getElementById('app-version')?.textContent);
  await sleep(600);
  const result = await act(tab);
  const image = result ?? (await tab.screenshot());
  await tab.close();
  return image;
}

/** The Markdown rendered by the extension's own preview. */
const rendered = (lang, text) =>
  panel({ language: lang, themeMode: 'light', panelTab: 'write', previewDraft: text }, null, async (tab) => {
    await sleep(2500);
    return tab.locator('#write-preview').screenshot();
  }, 560, 1600);

const frame = (caption, body) =>
  page(1280, 800, `<div style="height:80px;display:flex;align-items:center;padding:0 24px;font-size:26px;font-weight:600">${lines([caption])}</div>${body}`,
    `background:${FOG};color:${NAVY}`);
const box = (left, width, image, extra = '') =>
  `<div style="position:absolute;left:${left}px;top:80px;width:${width}px;height:696px;border:1px solid ${LINE};border-radius:8px;overflow:hidden;box-sizing:border-box;background:#fff;${extra}">${image}</div>`;
const duo = (caption, main, side) =>
  frame(caption, box(24, 820, `<img src="${png(main)}" style="display:block;width:818px">`) +
    box(860, 396, `<img src="${png(side)}" style="display:block;width:394px">`));

async function webPage(html, act = async () => {}) {
  const tab = await browser.newPage({ viewport: { width: 818, height: 694 } });
  await tab.setContent(`<meta charset="utf-8">${html}`);
  await act(tab);
  const image = await tab.screenshot();
  await tab.close();
  return image;
}

for (const lang of ['vi', 'en']) {
  const c = COPY[lang];
  const dir = join(out, lang);
  mkdirSync(dir, { recursive: true });
  const base = { language: lang, themeMode: 'light' };

  // 1. The raw file next to what the extension shows.
  const after = await rendered(lang, c.file);
  const escaped = c.file.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const label = (text) => `<div style="padding:14px 20px;border-bottom:1px solid ${LINE};font-size:15px;font-weight:600">${text}</div>`;
  await shoot(browser, frame(c.captions[0],
    box(24, 560, `${label(c.before)}<pre style="margin:0;padding:24px;font-size:16px;line-height:1.7;color:#5b6b7a;white-space:pre-wrap">${escaped}</pre>`) +
    box(600, 656, `${label(c.after)}<div style="height:630px;display:flex;align-items:center;justify-content:center"><img src="${png(after)}" style="max-width:620px;max-height:620px"></div>`)),
    1280, 800, join(dir, 'screenshot-1.png'));

  // 2. Sheets with the automatic preview, settings open beside it.
  sheetHtml = sheetPage(c);
  const sheet = await context.newPage();
  await sheet.setViewportSize({ width: 818, height: 694 });
  let sheetImage;
  const settings = await panel({ ...base, panelTab: 'settings', autoPreview: true }, null, async (tab) => {
    await tab.evaluate(async () => {
      const [docs] = ['content-sheets'];
      await chrome.scripting.unregisterContentScripts({ ids: [docs] }).catch(() => {});
      await chrome.scripting.registerContentScripts([
        { id: docs, js: ['content-sheets.js'], matches: ['https://docs.google.com/spreadsheets/*'], runAt: 'document_end' },
      ]);
    });
    await sheet.goto('https://docs.google.com/spreadsheets/d/demo12345/edit');
    await sleep(1200);
    await sheet.evaluate((text) => (document.getElementById('t-formula-bar-input').innerText = text), c.report);
    await sleep(2500);
    sheetImage = await sheet.screenshot();
    await tab.bringToFront();
    return tab.screenshot();
  });
  await sheet.close();
  await shoot(browser, duo(c.captions[1], sheetImage, settings), 1280, 800, join(dir, 'screenshot-2.png'));

  // 3. Actions for the open document.
  const doc = await webPage(docPage(c.docTitle, (await webText(c.note))));
  const actions = await panel({ ...base, panelTab: 'file' },
    { url: 'https://docs.google.com/document/d/demo12345/edit', title: `${c.docTitle} - Google Docs`, active: true });
  await shoot(browser, duo(c.captions[2], doc, actions), 1280, 800, join(dir, 'screenshot-3.png'));

  // 4. Table converter.
  const plainSheet = await webPage(sheetPage(c));
  const tables = await panel({ ...base, panelTab: 'table' }, null, async (tab) => {
    await tab.locator('#table-input').fill(c.table.map((row) => row.join('\t')).join('\n'));
    await sleep(300);
  });
  await shoot(browser, duo(c.captions[3], plainSheet, tables), 1280, 800, join(dir, 'screenshot-4.png'));

  // 5. Writing, and the same text once pasted into a document.
  const write = await panel({ ...base, panelTab: 'write', previewDraft: c.note }, null, async () => {
    await sleep(1500);
  });
  await shoot(browser, duo(c.captions[4], doc, write), 1280, 800, join(dir, 'screenshot-5.png'));

  const banner = (w, h, big) =>
    page(w, h, `<div style="height:100%;display:flex;align-items:center;gap:${big ? 64 : 22}px;padding:0 ${big ? 120 : 26}px">
      <img src="${svgUri(mark({ tile: FOG, ink: NAVY }))}" width="${big ? 220 : 88}" height="${big ? 220 : 88}">
      <div><div style="font-size:${big ? 38 : 19}px;color:${SILVER};font-weight:600;margin-bottom:${big ? 12 : 6}px">Kitpane</div><div style="font-weight:600;font-size:${big ? 62 : 27}px;line-height:1.25">${lines(big ? c.head : c.tile)}</div>
      ${big ? `<div style="color:${SILVER};font-size:27px;margin-top:20px;line-height:1.5">${lines(c.sub)}</div>` : ''}</div></div>`,
      `background:${NAVY};color:${FOG}`);
  await shoot(browser, banner(440, 280, false), 440, 280, join(dir, 'promo-tile.png'));
  await shoot(browser, banner(1400, 560, true), 1400, 560, join(dir, 'marquee.png'));
}

/** The note as formatted HTML, the way it looks after "Copy for Docs". */
async function webText(markdown) {
  return panel({ language: 'en', themeMode: 'light', panelTab: 'write', previewDraft: markdown }, null, async (tab) => {
    await sleep(1200);
    return tab.evaluate(() => {
      const body = document.getElementById('write-preview-host').shadowRoot.querySelector('.markdown-body');
      return `<style>h2{margin-top:0}table{border-collapse:collapse}td,th{border:1px solid #d3dae1;padding:6px 14px;text-align:left}ul{padding-left:20px}</style>${body.innerHTML}`;
    });
  });
}

await context.close();
await browser.close();
console.log('store images built');
