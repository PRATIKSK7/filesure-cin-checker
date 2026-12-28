import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../src/domain';
import {
  countDiagnosticsBySeverity,
  filterValidationResults,
  paginateResults,
  sortValidationResults,
} from '../../src/utils/resultFilters';

describe('resultFilters utility (synthetic test inputs only)', () => {
  const sampleBatch = validateBatch(
    [
      'L62011MH2019PLC000001',
      'U74900OR2005PTC000002',
      'U74900CG2021PTC000003',
      'ABA-0001',
      'aba0002',
      'U74900MH2018PTC00001',
      'NOT-VALID-ID',
    ].join('\n'),
    { currentYear: 2026 },
  );

  it('filters by status without mutating underlying batch results', () => {
    const validOnly = filterValidationResults(
      sampleBatch.results,
      'VALID_FORMAT',
      'ALL',
      '',
    );
    expect(validOnly).toHaveLength(3);
    expect(sampleBatch.results).toHaveLength(7);

    const checkOnly = filterValidationResults(sampleBatch.results, 'CHECK', 'ALL', '');
    expect(checkOnly).toHaveLength(2);

    const invalidOnly = filterValidationResults(
      sampleBatch.results,
      'INVALID',
      'ALL',
      '',
    );
    expect(invalidOnly).toHaveLength(2);
  });

  it('filters by identifier type and combined status + type', () => {
    const llpins = filterValidationResults(sampleBatch.results, 'ALL', 'LLPIN', '');
    expect(llpins).toHaveLength(2);

    const validLlpins = filterValidationResults(
      sampleBatch.results,
      'VALID_FORMAT',
      'LLPIN',
      '',
    );
    expect(validLlpins).toHaveLength(1);
    expect(validLlpins[0]?.normalizedInput).toBe('ABA-0001');

    const unknowns = filterValidationResults(
      sampleBatch.results,
      'ALL',
      'UNKNOWN',
      '',
    );
    expect(unknowns).toHaveLength(1);
  });

  it('searches by both rawInput and normalizedInput case-insensitively', () => {
    const searchUnhyphenatedRaw = filterValidationResults(
      sampleBatch.results,
      'ALL',
      'ALL',
      'aba0002',
    );
    expect(searchUnhyphenatedRaw).toHaveLength(1);
    expect(searchUnhyphenatedRaw[0]?.rawInput).toBe('aba0002');

    const searchNormalizedHyphenated = filterValidationResults(
      sampleBatch.results,
      'ALL',
      'ALL',
      'ABA-0002',
    );
    expect(searchNormalizedHyphenated).toHaveLength(1);
    expect(searchNormalizedHyphenated[0]?.normalizedInput).toBe('ABA-0002');
  });

  it('counts diagnostics by severity accurately', () => {
    const unhyphenatedRow = sampleBatch.results.find((r) => r.rawInput === 'aba0002');
    expect(unhyphenatedRow).toBeDefined();
    if (!unhyphenatedRow) return;

    const counts = countDiagnosticsBySeverity(unhyphenatedRow.diagnostics);
    expect(counts).toEqual({
      errorCount: 0,
      warningCount: 1,
      infoCount: 0,
    });
  });

  it('sorts results by status, identifier, and year without mutating original array', () => {
    const byStatus = sortValidationResults(sampleBatch.results, 'status', 'asc');
    expect(byStatus[0]?.status).toBe('INVALID');
    expect(byStatus[byStatus.length - 1]?.status).toBe('VALID_FORMAT');

    const byYearDesc = sortValidationResults(sampleBatch.results, 'year', 'desc');
    expect(byYearDesc[0]?.incorporationYear).toBe(2021);

    // Original order preserved
    expect(sampleBatch.results[0]?.rawInput).toBe('L62011MH2019PLC000001');
  });

  it('paginates large result sets cleanly without truncating totalItems', () => {
    const manyRows = Array.from({ length: 130 }, (_, idx) => sampleBatch.results[idx % sampleBatch.results.length]!);
    const page1 = paginateResults(manyRows, 1, 50);
    expect(page1.items).toHaveLength(50);
    expect(page1.totalItems).toBe(130);
    expect(page1.totalPages).toBe(3);
    expect(page1.startIndex).toBe(1);
    expect(page1.endIndex).toBe(50);

    const page3 = paginateResults(manyRows, 3, 50);
    expect(page3.items).toHaveLength(30);
    expect(page3.startIndex).toBe(101);
    expect(page3.endIndex).toBe(130);

    const clamped = paginateResults(manyRows, 99, 50);
    expect(clamped.currentPage).toBe(3);
  });
});
