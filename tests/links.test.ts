import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanTitle,
  fileActions,
  markdownLink,
  parseGoogleUrl,
} from '../src/sidepanel/file/links.ts';

const byKey = (url: string) =>
  Object.fromEntries(fileActions(parseGoogleUrl(url)!, 'T').map((a) => [a.key, a.text]));

test('reads each kind of file address', () => {
  const sheet = parseGoogleUrl('https://docs.google.com/spreadsheets/u/1/d/abc12345/edit#gid=7');
  assert.deepEqual(sheet, { kind: 'sheet', id: 'abc12345', account: '1', gid: '7' });
  assert.equal(parseGoogleUrl('https://docs.google.com/document/d/abc12345/edit')?.kind, 'doc');
  assert.equal(
    parseGoogleUrl('https://docs.google.com/presentation/d/abc12345/edit')?.kind,
    'slides'
  );
  assert.equal(parseGoogleUrl('https://drive.google.com/file/d/abc12345/view')?.kind, 'file');
  assert.equal(
    parseGoogleUrl('https://drive.google.com/drive/u/0/folders/abc12345')?.kind,
    'folder'
  );
});

test('ignores other pages', () => {
  assert.equal(parseGoogleUrl('https://example.com/document/d/abc12345'), null);
  assert.equal(parseGoogleUrl('https://drive.google.com/drive/my-drive'), null);
  assert.equal(parseGoogleUrl(''), null);
});

test('builds document links', () => {
  const doc = byKey('https://docs.google.com/document/d/abc12345/edit?tab=t.0');
  assert.equal(doc.copyLink, 'https://docs.google.com/document/d/abc12345/edit');
  assert.equal(doc.makeCopy, 'https://docs.google.com/document/d/abc12345/copy');
  assert.equal(doc.pdf, 'https://docs.google.com/document/d/abc12345/export?format=pdf');
});

test('exports the open sheet tab as CSV', () => {
  const sheet = byKey('https://docs.google.com/spreadsheets/d/abc12345/edit#gid=42');
  assert.match(sheet.csv, /format=csv&gid=42$/);
});

test('gives a direct download link for a Drive file', () => {
  const file = byKey('https://drive.google.com/file/d/abc12345/view');
  assert.equal(file.directLink, 'https://drive.google.com/uc?export=download&id=abc12345');
});

test('cleans titles and escapes Markdown links', () => {
  assert.equal(cleanTitle('Plan 2027 - Google Docs'), 'Plan 2027');
  assert.equal(cleanTitle('Bảng giá - Google Trang tính'), 'Bảng giá');
  assert.equal(markdownLink('[a]', 'u'), '[\\[a\\]](u)');
});
