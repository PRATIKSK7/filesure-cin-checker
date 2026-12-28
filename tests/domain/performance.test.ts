import { describe, expect, it } from 'vitest';
import { validateBatch } from '../../src/domain';
import {
  filterValidationResults,
  paginateResults,
  sortValidationResults,
} from '../../src/utils/resultFilters';

describe('batch engine performance at 5,000+ identifiers (synthetic inputs only)', () => {
  it('validates 5,000 mixed CIN, LLPIN, duplicate, and invalid lines quickly', () => {
    const lines: string[] = [];
    for (let i = 0; i < 5000; i++) {
      const mod = i % 5;
      const serial6 = String(i + 1).padStart(6, '0');
      const serial4 = String((i % 9999) + 1).padStart(4, '0');

      if (mod === 0) {
        lines.push(`U62011MH2020PTC${serial6}`);
      } else if (mod === 1) {
        lines.push(`L45200DL2018PLC${serial6}`);
      } else if (mod === 2) {
        const l1 = String.fromCharCode(65 + (i % 26));
        const l2 = String.fromCharCode(65 + (Math.floor(i / 26) % 26));
        lines.push(`A${l1}${l2}-${serial4}`);
      } else if (mod === 3) {
        lines.push(`U74900CG2021PTC${serial6}`); // unverified alias -> CHECK
      } else {
        lines.push(`INVALID_${i}`);
      }
    }

    const payload = lines.join('\n');
    const startMs = performance.now();
    const batch = validateBatch(payload, { currentYear: 2026 });
    const elapsedMs = performance.now() - startMs;

    expect(batch.results).toHaveLength(5000);
    expect(
      batch.summary.validFormatCount +
        batch.summary.checkCount +
        batch.summary.invalidCount,
    ).toBe(5000);
    // Should easily complete well under 500ms even on slow CI runners
    expect(elapsedMs).toBeLessThan(500);

    // Filter, sort, and paginate 5,000 rows without truncating totalItems
    const filtered = filterValidationResults(batch.results, 'VALID_FORMAT', 'ALL', '');
    const sorted = sortValidationResults(filtered, 'identifier', 'desc');
    const page1 = paginateResults(sorted, 1, 50);
    expect(page1.totalItems).toBe(batch.summary.validFormatCount);
    expect(page1.items).toHaveLength(50);
    expect(page1.totalPages).toBe(Math.ceil(batch.summary.validFormatCount / 50));
  });
});
