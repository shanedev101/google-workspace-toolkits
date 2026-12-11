import { test } from 'node:test';
import assert from 'node:assert/strict';
import { driveDownloadUrl, fetchDriveFile } from '../src/background/driveFile.ts';

const ID = '1aCvHl1O3fEjsgUZr7_8vieW_Bs2-Q62N';
const PAGE = `https://drive.google.com/file/d/${ID}/view`;
const reply = (body: string, type: string, status = 200) =>
  (async () => new Response(body, { status, headers: { 'content-type': type } })) as typeof fetch;

test('builds the download address', () => {
  assert.equal(driveDownloadUrl(ID, PAGE), `https://drive.google.com/uc?export=download&id=${ID}`);
});

test('keeps the account of the page', () => {
  const fromPath = driveDownloadUrl(ID, 'https://drive.google.com/drive/u/2/my-drive');
  const fromQuery = driveDownloadUrl(ID, `${PAGE}?authuser=1`);
  assert.match(fromPath!, /authuser=2$/);
  assert.match(fromQuery!, /authuser=1$/);
});

test('refuses a bad id or a page that is not Drive', () => {
  assert.equal(driveDownloadUrl('../../x&id=1', PAGE), null);
  assert.equal(driveDownloadUrl(undefined, PAGE), null);
  assert.equal(driveDownloadUrl(ID, 'https://evil.example/drive.google.com'), null);
  assert.equal(driveDownloadUrl(ID, ''), null);
});

test('returns the file text', async () => {
  const result = await fetchDriveFile(ID, PAGE, reply('# Hello', 'text/markdown'));
  assert.deepEqual(result, { ok: true, text: '# Hello' });
});

test('treats a web page, an error status or a network failure as no file', async () => {
  const html = await fetchDriveFile(ID, PAGE, reply('<html>', 'text/html; charset=utf-8'));
  const denied = await fetchDriveFile(ID, PAGE, reply('', 'text/plain', 403));
  const offline = await fetchDriveFile(ID, PAGE, (async () => {
    throw new TypeError('Failed to fetch');
  }) as typeof fetch);
  assert.equal(html.ok, false);
  assert.equal(denied.ok, false);
  assert.equal(offline.ok, false);
});

test('refuses a very large file', async () => {
  const result = await fetchDriveFile(ID, PAGE, reply('a'.repeat(2_000_001), 'text/plain'));
  assert.equal(result.ok, false);
});
