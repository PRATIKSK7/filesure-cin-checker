import { describe, expect, it } from 'vitest';
import {
  classifyCandidate,
  parseCanonicalLlpin,
  parseCinSegments,
  parseUnhyphenatedLlpin,
} from '../../src/domain';

describe('parsers and candidate classifier (synthetic test inputs only)', () => {
  it('parses a 21-character CIN into exact positional slices', () => {
    const segments = parseCinSegments('L62011KA2019PLC000042');

    expect(segments).toEqual({
      kind: 'CIN',
      listingStatus: 'L',
      industryCode: '62011',
      stateCode: 'KA',
      incorporationYear: '2019',
      companyClassification: 'PLC',
      registrationNumber: '000042',
    });
  });

  it('returns null from parseCinSegments when length is not 21', () => {
    expect(parseCinSegments('U74900MH2018PTC00000')).toBeNull();
    expect(parseCinSegments('U74900MH2018PTC0000012')).toBeNull();
  });

  it('parses canonical and unhyphenated LLPIN formats', () => {
    expect(parseCanonicalLlpin('ABA-0042')).toEqual({
      kind: 'LLPIN',
      prefix: 'ABA',
      registrationNumber: '0042',
      hadHyphen: true,
      canonicalFormat: 'ABA-0042',
    });

    expect(parseUnhyphenatedLlpin('ABA0042')).toEqual({
      kind: 'LLPIN',
      prefix: 'ABA',
      registrationNumber: '0042',
      hadHyphen: false,
      canonicalFormat: 'ABA-0042',
    });
  });

  it('classifies candidates according to strict precedence without cross-misclassification', () => {
    expect(classifyCandidate('F00123').kind).toBe('FOREIGN_HEURISTIC');
    expect(classifyCandidate('F-00123').kind).toBe('FOREIGN_HEURISTIC');

    expect(classifyCandidate('AAA-0001').kind).toBe('LLPIN_CANONICAL');
    expect(classifyCandidate('AAA0001').kind).toBe('LLPIN_UNHYPHENATED');

    const cin = classifyCandidate('U74900MH2018PTC000001');
    expect(cin.kind).toBe('CIN_CANDIDATE');
    expect(cin.identifierType).toBe('CIN');

    const shortCin = classifyCandidate('U74900MH2018PTC00001');
    expect(shortCin.kind).toBe('CIN_CANDIDATE');
    expect(shortCin.identifierType).toBe('CIN');

    expect(classifyCandidate('AA-1234').kind).toBe('LLPIN_MALFORMED');
    expect(classifyCandidate('AAA-123').kind).toBe('LLPIN_MALFORMED');
    expect(classifyCandidate('12A4567').kind).toBe('LLPIN_MALFORMED');

    // GSTIN & PAN fall cleanly to UNKNOWN
    expect(classifyCandidate('27AABCU9603R1ZM').kind).toBe('UNKNOWN');
    expect(classifyCandidate('AABCU9603R').kind).toBe('UNKNOWN');
  });
});
