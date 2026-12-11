/** Reads a table in any common text form and writes it in another. */
export type Table = string[][];
export type Format = 'markdown' | 'csv' | 'tsv' | 'json';

/** Splits delimited text, honouring quoted cells that contain separators or line breaks. */
function parseDelimited(text: string, separator: string): Table {
  const rows: Table = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (char === '"' && cell === '') {
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else if (char !== '\r') {
      cell += char;
    }
  }
  if (cell !== '' || row.length) rows.push([...row, cell]);
  return rows;
}

function parseMarkdown(lines: string[]): Table {
  const divider = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
  return lines
    .filter((line) => line.includes('|') && !divider.test(line))
    .map((line) =>
      line
        .trim()
        .replace(/^\||\|$/g, '')
        .split(/(?<!\\)\|/)
        .map((cell) =>
          cell
            .trim()
            .replace(/\\\|/g, '|')
            .replace(/<br\s*\/?>/gi, '\n')
        )
    );
}

function parseJson(text: string): Table | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const list = Array.isArray(data) ? data : [data];
  const asText = (value: unknown) =>
    value === null || value === undefined
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);
  if (list.every(Array.isArray)) return (list as unknown[][]).map((row) => row.map(asText));
  if (!list.every((item) => item && typeof item === 'object')) return null;
  const objects = list as Record<string, unknown>[];
  const keys = [...new Set(objects.flatMap((item) => Object.keys(item)))];
  return [keys, ...objects.map((item) => keys.map((key) => asText(item[key])))];
}

/**
 * Detects JSON, a Markdown table, cells copied from Sheets (tabs) or CSV.
 * In: 'name,qty\npen,2'. Out: [['name','qty'],['pen','2']], or null if it is not a table.
 */
export function parseTable(input: string): Table | null {
  const text = input.replace(/^\ufeff/, '').replace(/^\s*\n|\n\s*$/g, '');
  if (!text.trim()) return null;
  const lines = text.split(/\r?\n/);
  let rows: Table | null = null;
  if (/^\s*[[{]/.test(text)) rows = parseJson(text);
  else if (/^\s*\|?\s*:?-+:?\s*\|/.test(lines[1] || '')) rows = parseMarkdown(lines);
  else if (text.includes('\t')) rows = parseDelimited(text, '\t');
  else if (lines[0].includes(',')) rows = parseDelimited(text, ',');
  else if (lines[0].includes(';')) rows = parseDelimited(text, ';');
  if (!rows?.length) return null;
  const width = Math.max(...rows.map((row) => row.length));
  return rows.map((row) => [...row, ...Array<string>(width - row.length).fill('')]);
}

function quote(cell: string, separator: string): string {
  return cell.includes(separator) || /["\n\r]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;
}

/** Plain numbers become JSON numbers. Codes such as '007' or long ids stay text. */
function jsonValue(cell: string): string | number {
  return /^-?(0|[1-9]\d*)(\.\d+)?$/.test(cell) && cell.length <= 15 ? Number(cell) : cell;
}

/** The first row is the header. */
export function formatTable(table: Table, format: Format): string {
  if (format === 'csv' || format === 'tsv') {
    const separator = format === 'csv' ? ',' : '\t';
    return table.map((row) => row.map((c) => quote(c, separator)).join(separator)).join('\n');
  }
  const [header, ...body] = table;
  if (format === 'json') {
    const items = body.map((row) =>
      Object.fromEntries(header.map((key, i) => [key || `column${i + 1}`, jsonValue(row[i])]))
    );
    return JSON.stringify(items, null, 2);
  }
  const line = (row: string[]) =>
    `| ${row.map((c) => c.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>')).join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...body.map(line)].join('\n');
}
