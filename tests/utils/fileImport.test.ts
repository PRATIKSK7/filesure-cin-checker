import { describe, expect, it } from 'vitest';
import {
  processCsvContent,
  processTxtContent,
  readLocalTextFile,
  validateFileExtension,
} from '../../src/utils/fileImport';

describe('fileImport utilities (synthetic test inputs only)', () => {
  it('validates supported extensions case-insensitively', () => {
    expect(validateFileExtension('batch.txt', 'txt')).toBe(true);
    expect(validateFileExtension('BATCH.TXT', 'txt')).toBe(true);
    expect(validateFileExtension('batch.csv', 'txt')).toBe(false);
    expect(validateFileExtension('records.csv', 'csv')).toBe(true);
    expect(validateFileExtension('records.xlsx', 'csv')).toBe(false);
  });

  it('imports valid multiline TXT files preserving exact line content', () => {
    const raw = '  L62011MH2019PLC000001\r\naba0001\r\nINVALID-ROW';
    const result = processTxtContent(raw, 'sample.txt');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.fileName).toBe('sample.txt');
    expect(result.content).toBe(raw);
    expect(result.isWhitespaceOnly).toBe(false);
    expect(result.lineCount).toBe(3);
  });

  it('handles empty, whitespace-only, and invalid-extension TXT files', () => {
    const empty = processTxtContent('', 'empty.txt');
    expect(empty.ok).toBe(false);

    const whitespaceOnly = processTxtContent('   \n\t\n  ', 'spaces.txt');
    expect(whitespaceOnly.ok).toBe(true);
    if (whitespaceOnly.ok) {
      expect(whitespaceOnly.isWhitespaceOnly).toBe(true);
      expect(whitespaceOnly.content).toBe('   \n\t\n  ');
    }

    const wrongExt = processTxtContent('ABA-0001', 'batch.json');
    expect(wrongExt.ok).toBe(false);
  });

  it('processes CSV files with recognized headers and headerless CSVs without discarding row 1', () => {
    const withHeader = processCsvContent(
      'Entity Name,Corporate Identification Number\nSynthetic A,L62011MH2019PLC000001',
      'with-header.csv',
    );
    expect(withHeader.ok).toBe(true);
    if (withHeader.ok) {
      expect(withHeader.analysis.hasHeader).toBe(true);
      expect(withHeader.analysis.suggestedColumnIndex).toBe(1);
      expect(withHeader.analysis.dataRowCount).toBe(1);
    }

    const headerless = processCsvContent(
      'BAD-FIRST-ROW,Note A\nABA-0001,Note B',
      'no-header.csv',
    );
    expect(headerless.ok).toBe(true);
    if (headerless.ok) {
      expect(headerless.analysis.hasHeader).toBe(false);
      expect(headerless.analysis.suggestedColumnIndex).toBeNull();
      expect(headerless.analysis.dataRowCount).toBe(2);
    }
  });

  it('rejects invalid CSV extensions and malformed CSV quoting', () => {
    const badExt = processCsvContent('CIN\nABA-0001', 'data.txt');
    expect(badExt.ok).toBe(false);

    const badQuotes = processCsvContent('"CIN","Name"\n"UNCLOSED,Row', 'broken.csv');
    expect(badQuotes.ok).toBe(false);
  });

  it('reads File objects locally and reports read failures cleanly', async () => {
    const goodFile = new File(['L62011MH2019PLC000001\nABA-0001'], 'ids.txt', {
      type: 'text/plain',
    });
    const goodRes = await readLocalTextFile(goodFile);
    expect(goodRes).toEqual({
      ok: true,
      content: 'L62011MH2019PLC000001\nABA-0001',
    });

    const failingFile = {
      name: 'unreadable.csv',
      text: async () => {
        throw new Error('Permission denied');
      },
    } as unknown as File;
    const failRes = await readLocalTextFile(failingFile);
    expect(failRes.ok).toBe(false);
    if (!failRes.ok) {
      expect(failRes.error).toContain('unreadable.csv');
    }
  });
});
