/** The "Tables" tab: paste a table, copy it in another format. */
import { onLanguage, t } from '../i18n';
import { byId, copyText, pasteInto, setText } from '../ui';
import { formatTable, parseTable, type Format } from './table';

export function setupTableTab(): void {
  const input = byId<HTMLTextAreaElement>('table-input');
  const output = byId<HTMLTextAreaElement>('table-output');
  const status = byId('table-status');
  const copy = byId<HTMLButtonElement>('table-copy');
  const buttons = [...byId('table-format').querySelectorAll('button')];
  let format: Format = 'markdown';

  const render = () => {
    const table = parseTable(input.value);
    output.value = table ? formatTable(table, format) : '';
    copy.disabled = !table;
    status.textContent = table
      ? t('tableSize', { rows: table.length, cols: table[0].length })
      : input.value.trim()
        ? t('tableUnknown')
        : '';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.format === format));
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      format = button.dataset.format as Format;
      chrome.storage.local.set({ tableFormat: format });
      render();
    });
  }
  input.addEventListener('input', render);
  byId('table-paste').addEventListener('click', () => pasteInto(input));
  byId('table-clear').addEventListener('click', () => setText(input, ''));
  copy.addEventListener('click', () => copyText(output.value));
  chrome.storage.local.get(['tableFormat']).then((stored) => {
    if (stored.tableFormat) format = stored.tableFormat as Format;
    render();
  });
  onLanguage(render);
}
