import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatTable, parseTable } from '../src/sidepanel/convert/table.ts';

const table = [
  ['name', 'qty'],
  ['pen', '2'],
];

test('reads cells copied from Sheets', () => {
  assert.deepEqual(parseTable('name\tqty\npen\t2\n'), table);
});

test('reads CSV with quoted commas, quotes and line breaks', () => {
  assert.deepEqual(parseTable('a,b\n"x, y","say ""hi""\nbye"'), [
    ['a', 'b'],
    ['x, y', 'say "hi"\nbye'],
  ]);
});

test('reads a Markdown table', () => {
  assert.deepEqual(parseTable('| name | qty |\n| :--- | ---: |\n| pen | 2 |'), table);
});

test('reads JSON objects with uneven keys', () => {
  assert.deepEqual(parseTable('[{"a":1},{"b":null,"a":2}]'), [
    ['a', 'b'],
    ['1', ''],
    ['2', ''],
  ]);
});

test('says no when the text is not a table', () => {
  assert.equal(parseTable('just a sentence'), null);
  assert.equal(parseTable('   '), null);
  assert.equal(parseTable('{broken'), null);
});

test('writes Markdown and escapes pipes and line breaks', () => {
  assert.equal(formatTable([['a'], ['x|y\nz']], 'markdown'), '| a |\n| --- |\n| x\\|y<br>z |');
});

test('writes JSON with numbers but keeps codes as text', () => {
  assert.deepEqual(
    JSON.parse(
      formatTable(
        [
          ['id', 'n'],
          ['007', '12.5'],
        ],
        'json'
      )
    ),
    [{ id: '007', n: 12.5 }]
  );
});

test('CSV survives a round trip', () => {
  const rows = [
    ['a', 'b'],
    ['1,2', '"q"'],
  ];
  assert.deepEqual(parseTable(formatTable(rows, 'csv')), rows);
});
