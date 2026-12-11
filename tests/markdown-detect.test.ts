import { test } from 'node:test';
import assert from 'node:assert/strict';
import { looksLikeMarkdown, stripFence } from '../src/content/shared/markdown-detect.ts';

test('recognises clear Markdown', () => {
  const samples = [
    '## Kế hoạch',
    '| a | b |\n| --- | --- |\n| 1 | 2 |',
    '- [ ] việc cần làm',
    '- một\n- hai',
    'Công thức $E = mc^2$',
    '$$\n\\sum x_i\n$$',
    'Chữ **đậm** ở đây',
    'Xem [tài liệu](https://example.com)',
    'Chạy `npm test`',
    '```mermaid\npie\n"a": 1\n```',
    '```mermaid\npie title Chart\n"a": 1\n',
  ];
  for (const sample of samples) assert.equal(looksLikeMarkdown(sample), true, sample);
});

test('stays quiet on ordinary cells and text', () => {
  const samples = [
    '',
    'Bút bi',
    '12000',
    '=SUM(A1:A5)',
    '=IF(A1="**x**",1,2)',
    'Giá $5 và $10',
    'Mã #12 | kho A',
    '- 5',
    'a * b * c',
    'user_name_id',
    '```',
  ];
  for (const sample of samples) assert.equal(looksLikeMarkdown(sample), false, sample);
});

test('removes a markdown wrapper but keeps other code blocks', () => {
  assert.equal(stripFence('```markdown\n# A\n```'), '# A');
  assert.equal(stripFence('```mermaid\npie\n```'), '```mermaid\npie\n```');
});
