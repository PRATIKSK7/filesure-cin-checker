/**
 * Pure RFC-4180-compatible CSV parser and identifier-column analyzer.
 * Runs completely locally in memory; treats all file content as untrusted text.
 */

export interface CsvColumnDescriptor {
  readonly index: number;
  readonly headerName: string | null;
  readonly sampleValue: string;
  readonly isRecognizedHeader: boolean;
}

export interface CsvStructureAnalysis {
  readonly hasHeader: boolean;
  readonly columns: readonly CsvColumnDescriptor[];
  readonly suggestedColumnIndex: number | null;
  readonly dataRowCount: number;
}

export type CsvParseResult =
  | {
      readonly ok: true;
      readonly rows: readonly (readonly string[])[];
    }
  | {
      readonly ok: false;
      readonly error: string;
    };

const RECOGNIZED_HEADER_NAMES: ReadonlySet<string> = new Set([
  'cin',
  'llpin',
  'cin/llpin',
  'cin / llpin',
  'cin or llpin',
  'cin_llpin',
  'cin-llpin',
  'corporate identification number',
  'corporate identity number',
  'llp identification number',
  'limited liability partnership identification number',
  'identifier',
  'identifiers',
]);

function normalizeHeaderKey(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isRecognizableIdentifierHeader(header: string): boolean {
  return RECOGNIZED_HEADER_NAMES.has(normalizeHeaderKey(header));
}

/**
 * Parses CSV text supporting CRLF/LF, quoted fields, embedded commas/newlines,
 * and escaped double-quotes (""). Rejects malformed quoting cleanly.
 */
export function parseCsv(rawText: string): CsvParseResult {
  const text = rawText.startsWith('\uFEFF') ? rawText.slice(1) : rawText;

  if (text.trim().length === 0) {
    return {
      ok: false,
      error: 'The CSV file is empty or contains only whitespace.',
    };
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;
  let justClosedQuote = false;
  let fieldStarted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === undefined) continue;

    if (inQuotes) {
      if (ch === '"') {
        const next = text[i + 1];
        if (next === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
          justClosedQuote = true;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (justClosedQuote) {
      if (ch === ',') {
        currentRow.push(currentField);
        currentField = '';
        justClosedQuote = false;
        fieldStarted = false;
        continue;
      }
      if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && text[i + 1] === '\n') {
          i++;
        }
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        justClosedQuote = false;
        fieldStarted = false;
        continue;
      }
      if (ch === ' ' || ch === '\t') {
        // Tolerate trailing spaces after closing quote before comma/newline
        continue;
      }
      return {
        ok: false,
        error: `Malformed CSV quoting near character ${i + 1}: unexpected character "${ch}" after closing quote.`,
      };
    }

    if (ch === '"') {
      if (fieldStarted && currentField.trim().length > 0) {
        return {
          ok: false,
          error: `Malformed CSV quoting near character ${i + 1}: unexpected quote inside unquoted field.`,
        };
      }
      currentField = '';
      inQuotes = true;
      fieldStarted = true;
      continue;
    }

    if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
      fieldStarted = false;
      continue;
    }

    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i++;
      }
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      fieldStarted = false;
      continue;
    }

    currentField += ch;
    fieldStarted = true;
  }

  if (inQuotes) {
    return {
      ok: false,
      error: 'Malformed CSV: unclosed quotation mark reached before end of file.',
    };
  }

  if (fieldStarted || currentRow.length > 0 || justClosedQuote) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  // Filter out completely empty rows (e.g., blank separator lines)
  const nonEmptyRows = rows.filter((row) =>
    row.some((cell) => cell.trim().length > 0),
  );

  if (nonEmptyRows.length === 0) {
    return {
      ok: false,
      error: 'No usable rows were found in the CSV file.',
    };
  }

  return {
    ok: true,
    rows: nonEmptyRows,
  };
}

/**
 * Inspects parsed CSV rows to infer whether row 0 is a header row and whether
 * a recognizable CIN/LLPIN identifier column name exists.
 */
export function analyzeCsvStructure(
  rows: readonly (readonly string[])[],
  explicitHasHeader?: boolean,
): CsvStructureAnalysis {
  const firstRow = rows[0] ?? [];
  let maxColumns = 0;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r && r.length > maxColumns) {
      maxColumns = r.length;
    }
  }

  const recognizedIndex = firstRow.findIndex((cell) =>
    isRecognizableIdentifierHeader(cell),
  );

  let hasHeader: boolean;
  if (explicitHasHeader !== undefined) {
    hasHeader = explicitHasHeader;
  } else if (recognizedIndex !== -1) {
    hasHeader = true;
  } else {
    // Never guess that an unrecognized first row is a header.
    // Preserve it as data so malformed or unfamiliar identifiers are not lost.
    // Callers may pass explicitHasHeader=true when the user confirms a header row.
    hasHeader = false;
  }

  const dataStartIndex = hasHeader ? 1 : 0;
  const dataRowCount = Math.max(0, rows.length - dataStartIndex);
  const columns: CsvColumnDescriptor[] = [];

  for (let colIdx = 0; colIdx < maxColumns; colIdx++) {
    const headerRaw = hasHeader ? (firstRow[colIdx] ?? '').trim() : '';
    const headerName = hasHeader && headerRaw.length > 0 ? headerRaw : null;
    const isRecognizedHeader =
      headerName !== null && isRecognizableIdentifierHeader(headerName);

    let sampleValue = '';
    for (let rIdx = dataStartIndex; rIdx < rows.length; rIdx++) {
      const candidate = (rows[rIdx]?.[colIdx] ?? '').trim();
      if (candidate.length > 0) {
        sampleValue = candidate;
        break;
      }
    }

    columns.push({
      index: colIdx,
      headerName,
      sampleValue,
      isRecognizedHeader,
    });
  }

  let suggestedColumnIndex: number | null = null;
  if (hasHeader) {
    const match = columns.find((col) => col.isRecognizedHeader);
    suggestedColumnIndex = match ? match.index : null;
  }

  return {
    hasHeader,
    columns,
    suggestedColumnIndex,
    dataRowCount,
  };
}

/**
 * Extracts all values from the selected column as one value per line without discarding lines.
 */
export function extractCsvColumnAsLines(
  rows: readonly (readonly string[])[],
  columnIndex: number,
  hasHeader: boolean,
): string {
  const startIndex = hasHeader ? 1 : 0;
  const values: string[] = [];

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    values.push(row[columnIndex] ?? '');
  }

  return values.join('\n');
}
