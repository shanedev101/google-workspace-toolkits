import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const manifest = read('../manifest.json');

test('manifest and package versions match', () => {
  assert.equal(manifest.version, read('../package.json').version);
});

test('asks for no site access at install time', () => {
  assert.equal(manifest.host_permissions, undefined);
  assert.ok(!manifest.permissions.includes('declarativeNetRequest'));
});
