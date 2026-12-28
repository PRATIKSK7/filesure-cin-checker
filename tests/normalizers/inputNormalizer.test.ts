import { describe, expect, it } from 'vitest';
import { normalizeBatchInput, normalizeLine } from '../../src/domain';

describe('inputNormalizer (synthetic test inputs only)', () => {
  it('preserves rawInput untouched and strips leading/trailing ASCII whitespace without diagnostics', () => {
    const raw = '  \t U74900MH2018PTC000001 \t  ';
    const result = normalizeLine(raw, 1);

    expect(result.rawInput).toBe(raw);
    expect(result.normalizedInput).toBe('U74900MH2018PTC000001');
    expect(result.lineNumber).toBe(1);
    expect(result.hadInvisibleOrEdgeNbspRemoved).toBe(false);
    expect(result.hadInternalWhitespaceRemoved).toBe(false);
    expect(result.hadLowercaseNormalized).toBe(false);
    expect(result.diagnostics).toHaveLength(0);
  });

  it('records INFO INVISIBLE_WHITESPACE_STRIPPED for BOM, zero-width chars, and edge NBSP', () => {
    const raw = '\uFEFF\u00A0U74900\u200BMH2018PTC000001\u2060\u00A0';
    const result = normalizeLine(raw, 3);

    expect(result.rawInput).toBe(raw);
    expect(result.normalizedInput).toBe('U74900MH2018PTC000001');
    expect(result.hadInvisibleOrEdgeNbspRemoved).toBe(true);
    expect(result.hadInternalWhitespaceRemoved).toBe(false);
    expect(result.diagnostics.map((d) => d.code)).toEqual(['INVISIBLE_WHITESPACE_STRIPPED']);
    expect(result.diagnostics[0]?.severity).toBe('INFO');
  });

  it('records WARNING INPUT_WHITESPACE_CLEANED for internal ASCII spaces, tabs, and internal NBSP', () => {
    const rawWithSpaces = 'U74900 MH 2018 PTC 000001';
    const spacesResult = normalizeLine(rawWithSpaces, 1);
    expect(spacesResult.rawInput).toBe(rawWithSpaces);
    expect(spacesResult.normalizedInput).toBe('U74900MH2018PTC000001');
    expect(spacesResult.hadInternalWhitespaceRemoved).toBe(true);
    expect(spacesResult.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INPUT_WHITESPACE_CLEANED',
        severity: 'WARNING',
      }),
    );

    const rawWithInternalNbsp = 'AAA\u00A0-\u00A01234';
    const nbspResult = normalizeLine(rawWithInternalNbsp, 2);
    expect(nbspResult.normalizedInput).toBe('AAA-1234');
    expect(nbspResult.hadInternalWhitespaceRemoved).toBe(true);
    expect(nbspResult.diagnostics).toContainEqual(
      expect.objectContaining({
        code: 'INPUT_WHITESPACE_CLEANED',
        severity: 'WARNING',
      }),
    );
  });

  it('normalizes lowercase ASCII letters to uppercase without emitting any diagnostic', () => {
    const raw = 'u74900mh2018ptc000001';
    const result = normalizeLine(raw, 1);

    expect(result.rawInput).toBe(raw);
    expect(result.normalizedInput).toBe('U74900MH2018PTC000001');
    expect(result.hadLowercaseNormalized).toBe(true);
    expect(result.diagnostics).toHaveLength(0);
  });

  it('never silently removes arbitrary punctuation characters', () => {
    const raw = 'U74900.MH/2018;PTC_000001';
    const result = normalizeLine(raw, 1);

    expect(result.normalizedInput).toBe('U74900.MH/2018;PTC_000001');
    expect(result.diagnostics).toHaveLength(0);
  });

  it('tracks blankLinesSkipped and preserves 1-indexed line numbers across CRLF/LF', () => {
    const batch = normalizeBatchInput('  \r\nU74900MH2018PTC000001\r\n\t\nAAA-0001\n  \n');

    expect(batch.blankLinesSkipped).toBe(4);
    expect(batch.lines).toHaveLength(2);
    expect(batch.lines[0]?.lineNumber).toBe(2);
    expect(batch.lines[1]?.lineNumber).toBe(4);

    const noTrailingNewline = normalizeBatchInput('U74900MH2018PTC000001\n\nAAA-0001');
    expect(noTrailingNewline.blankLinesSkipped).toBe(1);
    expect(noTrailingNewline.lines.map((l) => l.lineNumber)).toEqual([1, 3]);
  });
});
