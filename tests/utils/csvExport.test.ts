import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../src/domain';
import {
  buildValidationCsv,
  CSV_EXPORT_HEADERS,
  escapeCsvCell,
  sanitizeCsvFormulaCell,
} from '../../src/utils/csvExport';
import { parseCsv } from '../../src/utils/csvParser';
import { filterValidationResults } from '../../src/utils/resultFilters';

describe('csvExport utilities (synthetic test inputs only)', () => {
  it('exports exact 23-column header structure and handles empty result arrays', () => {
    expect(CSV_EXPORT_HEADERS).toHaveLength(23);

    const emptyCsv = buildValidationCsv([], { includeBom: true });
    expect(emptyCsv.startsWith('\uFEFF')).toBe(true);

    const parsed = parseCsv(emptyCsv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]).toEqual([...CSV_EXPORT_HEADERS]);
  });

  it('escapes quotes, commas, and embedded newlines per RFC 4180', () => {
    expect(escapeCsvCell('plain')).toBe('plain');
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('protects against CSV formula injection without mutating original ValidationResult', () => {
    expect(sanitizeCsvFormulaCell('=CMD()')).toBe("'=CMD()");
    expect(sanitizeCsvFormulaCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvFormulaCell('-10')).toBe("'-10");
    expect(sanitizeCsvFormulaCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(sanitizeCsvFormulaCell('  =HYPERLINK("x")')).toBe('\'  =HYPERLINK("x")');
    expect(sanitizeCsvFormulaCell('L62011MH2019PLC000001')).toBe('L62011MH2019PLC000001');

    const batch = validateBatch('=CMD()\n+BAD,ID\nL62011MH2019PLC000001', {
      currentYear: 2026,
    });
    const csv = buildValidationCsv(batch.results, { includeBom: false });

    // Original rawInput in memory remains completely untouched
    expect(batch.results[0]?.rawInput).toBe('=CMD()');
    expect(batch.results[1]?.rawInput).toBe('+BAD,ID');

    const parsed = parseCsv(csv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    // Row 1 (=CMD()) has formula prefix neutralized in Original Input & Normalized Input
    expect(parsed.rows[1]?.[0]).toBe("'=CMD()");
    expect(parsed.rows[1]?.[1]).toBe("'=CMD()");
    // Row 2 (+BAD,ID) preserves comma via RFC 4180 quoting and neutralizes leading '+'
    expect(parsed.rows[2]?.[0]).toBe("'+BAD,ID");
  });

  it('represents LLPIN null CIN-only fields as empty cells, preserves Unicode, and joins multiple diagnostics', () => {
    const batch = validateBatch(
      ['L62011MH2019PLC000001', 'aba0001', 'aba0001', 'फ़ाइलसुर_INVALID'].join('\n'),
      { currentYear: 2026 },
    );

    const csv = buildValidationCsv(batch.results, { includeBom: true });
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const parsed = parseCsv(csv);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    // 1 header + 4 data rows
    expect(parsed.rows).toHaveLength(5);

    // Row 1: Valid CIN
    const cinRow = parsed.rows[1];
    expect(cinRow?.[0]).toBe('L62011MH2019PLC000001');
    expect(cinRow?.[3]).toBe('CIN');
    expect(cinRow?.[4]).toBe('Valid format');
    expect(cinRow?.[8]).toBe('Listed (L)');
    expect(cinRow?.[9]).toBe('MH');
    expect(cinRow?.[10]).toBe('Maharashtra');
    expect(cinRow?.[11]).toBe('2019');
    expect(cinRow?.[12]).toBe('PLC');

    // Row 3: Duplicate unhyphenated lowercase LLPIN (2 warnings: LLPIN_HYPHEN_NORMALIZED, BATCH_DUPLICATE_IDENTIFIER)
    const llpinDupRow = parsed.rows[3];
    expect(llpinDupRow?.[0]).toBe('aba0001');
    expect(llpinDupRow?.[1]).toBe('ABA-0001');
    expect(llpinDupRow?.[3]).toBe('LLPIN');
    expect(llpinDupRow?.[4]).toBe('Needs checking');
    expect(llpinDupRow?.[5]).toBe('Yes');
    expect(llpinDupRow?.[6]).toBe('2');
    expect(llpinDupRow?.[7]).toBe('2');
    // CIN-only columns (Listing Status..Industry Division Description, indices 8..16) are strictly empty
    for (let col = 8; col <= 16; col++) {
      expect(llpinDupRow?.[col]).toBe('');
    }
    expect(llpinDupRow?.[17]).toBe('0001'); // Registration Number
    expect(llpinDupRow?.[18]).toBe('0'); // Error Count
    expect(llpinDupRow?.[19]).toBe('2'); // Warning Count
    expect(llpinDupRow?.[20]).toBe('0'); // Info Count
    expect(llpinDupRow?.[21]).toBe(
      'LLPIN_HYPHEN_NORMALIZED; BATCH_DUPLICATE_IDENTIFIER',
    );
    expect(llpinDupRow?.[22]).toContain(' | ');

    // Row 4: Unicode preserved
    expect(parsed.rows[4]?.[0]).toBe('फ़ाइलसुर_INVALID');

    // Filtered export contains only filtered subset (both unhyphenated aba0001 rows are CHECK LLPINs)
    const filtered = filterValidationResults(batch.results, 'CHECK', 'LLPIN', '');
    const filteredCsv = buildValidationCsv(filtered);
    const parsedFiltered = parseCsv(filteredCsv);
    expect(parsedFiltered.ok).toBe(true);
    if (parsedFiltered.ok) {
      expect(parsedFiltered.rows).toHaveLength(3);
      expect(parsedFiltered.rows[1]?.[0]).toBe('aba0001');
      expect(parsedFiltered.rows[2]?.[0]).toBe('aba0001');
    }
  });
});
