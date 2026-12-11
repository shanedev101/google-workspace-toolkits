import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeIndicator } from '../src/content/docs/placement.ts';

const view = { width: 1200, height: 800 };

test('sits below the selection', () => {
  assert.deepEqual(placeIndicator({ x: 400, y: 300 }, 300, 250, view), { left: 320, top: 318 });
});

test('goes above the selection near the bottom edge', () => {
  assert.equal(placeIndicator({ x: 400, y: 780 }, 780, 700, view).top, 638);
});

test('stays inside the window', () => {
  assert.equal(placeIndicator({ x: 5, y: 100 }, 100, 100, view).left, 10);
  assert.equal(placeIndicator({ x: 1195, y: 100 }, 100, 100, view).left, 1010);
});
