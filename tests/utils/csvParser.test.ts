import { describe, expect, it } from 'vitest';
import {
  analyzeCsvStructure,
  extractCsvColumnAsLines,
  parseCsv,
} from '../../src/utils/csvParser';

describe('CSV parser', () => {
  it('parses ordinary CSV rows', () => {
    const result = parseCsv('CIN,Name\nABC,Example');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.rows).toEqual([['CIN', 'Name'], ['ABC', 'Example']]);
  });

  it('supports quoted commas and escaped quotes', () => {
    const result = parseCsv('"CIN","Company, Name"\n"ABC","Example ""Company"""');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.rows[1]).toEqual(['ABC', 'Example "Company"']);
  });

  it('rejects unclosed quotes', () => {
    expect(parseCsv('"CIN","Name\nABC,Example').ok).toBe(false);
  });

  it('recognizes a known CIN header', () => {
    const result = parseCsv('CIN,Name\nABC,Example');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const analysis = analyzeCsvStructure(result.rows);
    expect(analysis.hasHeader).toBe(true);
    expect(analysis.suggestedColumnIndex).toBe(0);
    expect(analysis.dataRowCount).toBe(1);
  });

  it('preserves an unrecognized first row as data', () => {
    const result = parseCsv('INVALID-CIN-001,Student A\nABC-1234,Student B');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const analysis = analyzeCsvStructure(result.rows);
    expect(analysis.hasHeader).toBe(false);
    expect(analysis.dataRowCount).toBe(2);
    expect(analysis.columns[0]?.sampleValue).toBe('INVALID-CIN-001');
  });

  it('supports an explicit header decision', () => {
    const analysis = analyzeCsvStructure(
      [['Company Registration', 'Name'], ['ABC', 'Example']],
      true,
    );
    expect(analysis.hasHeader).toBe(true);
    expect(analysis.dataRowCount).toBe(1);
  });

  it('extracts every selected-column data value', () => {
    expect(extractCsvColumnAsLines(
      [['CIN', 'Name'], ['ABC', 'First'], ['INVALID', 'Second']],
      0,
      true,
    )).toBe('ABC\nINVALID');
  });

  it('supports embedded newlines inside quoted fields, CRLF/LF, empty rows, and UTF-8 BOM', () => {
    const csv = '\uFEFF"CIN","Notes"\r\n"L62011MH2019PLC000001","Line 1\nLine 2"\r\n,\r\n"ABA-0001","Second"\n';
    const result = parseCsv(csv);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.rows).toEqual([
      ['CIN', 'Notes'],
      ['L62011MH2019PLC000001', 'Line 1\nLine 2'],
      ['ABA-0001', 'Second'],
    ]);
  });

  it('rejects unexpected quotes inside unquoted fields and trailing characters after closing quotes', () => {
    const innerQuote = parseCsv('CIN,Name\nABC"DEF,Test');
    expect(innerQuote.ok).toBe(false);

    const trailingChar = parseCsv('"CIN",Name\n"ABC"x,Test');
    expect(trailingChar.ok).toBe(false);
  });

  it('preserves empty cells in the selected column during extraction', () => {
    const extracted = extractCsvColumnAsLines(
      [['CIN', 'Name'], ['L62011MH2019PLC000001', 'A'], ['', 'B'], ['ABA-0001', 'C']],
      0,
      true,
    );
    expect(extracted).toBe('L62011MH2019PLC000001\n\nABA-0001');
  });
});
