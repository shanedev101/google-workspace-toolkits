import { test } from 'node:test';
import assert from 'node:assert/strict';
import { originsToRemove, sectionStates } from '../src/shared/sections.ts';

const all = { docs: true, sheets: true, drive: true };

test('turning on Drive does not turn on Docs or Sheets', () => {
  const saved = { docs: false, sheets: false, drive: true };
  assert.deepEqual(sectionStates(saved, all), saved);
});

test('nothing saved yet follows the permission, and no permission means off', () => {
  assert.deepEqual(sectionStates(undefined, all), all);
  assert.deepEqual(sectionStates(all, { docs: false, sheets: true, drive: false }), {
    docs: false,
    sheets: true,
    drive: false,
  });
});

test('turning off Drive keeps the Docs site while Docs or Sheets is on', () => {
  const kept = originsToRemove('drive', { docs: true, sheets: false, drive: false });
  assert.equal(kept.includes('https://docs.google.com/*'), false);
  const none = originsToRemove('drive', { docs: false, sheets: false, drive: false });
  assert.equal(none.includes('https://docs.google.com/*'), true);
});
