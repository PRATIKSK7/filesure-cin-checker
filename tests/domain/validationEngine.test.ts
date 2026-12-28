import { describe, expect, it } from 'vitest';
import { validateBatch, validateSingleIdentifier } from '../../src/domain';

describe('CIN & LLPIN validation engine (synthetic test patterns only)', () => {
  it('validates a canonical CIN and decodes all metadata segments accurately', () => {
    const res = validateSingleIdentifier('L62011MH2019PLC000001', { currentYear: 2026 });

    expect(res.status).toBe('VALID_FORMAT');
    expect(res.identifierType).toBe('CIN');
    expect(res.rawInput).toBe('L62011MH2019PLC000001');
    expect(res.normalizedInput).toBe('L62011MH2019PLC000001');
    expect(res.listingStatus).toBe('L');
    expect(res.listingStatusLabel).toBe('Listed');
    expect(res.industryCode).toBe('62011');
    expect(res.industryDivisionCode).toBe('62');
    expect(res.industryDivisionDescription).toContain('Computer programming');
    expect(res.stateCode).toBe('MH');
    expect(res.stateName).toBe('Maharashtra');
    expect(res.stateEvidenceCategory).toBe('CONFIRMED_CURRENT');
    expect(res.incorporationYear).toBe(2019);
    expect(res.companyClassification).toBe('PLC');
    expect(res.companyClassificationLabel).toBe('Public Limited Company');
    expect(res.registrationNumber).toBe('000001');
    expect(res.diagnostics).toHaveLength(0);
    expect(res.isDuplicate).toBe(false);
    expect(res.duplicateCount).toBe(1);
    expect(res.occurrenceIndex).toBe(1);
  });

  it('validates a canonical LLPIN and keeps all CIN-only metadata strictly null', () => {
    const res = validateSingleIdentifier('ABA-0001');

    expect(res.status).toBe('VALID_FORMAT');
    expect(res.identifierType).toBe('LLPIN');
    expect(res.normalizedInput).toBe('ABA-0001');
    expect(res.registrationNumber).toBe('0001');
    expect(res.parsedSegments).toEqual({
      kind: 'LLPIN',
      prefix: 'ABA',
      registrationNumber: '0001',
      hadHyphen: true,
      canonicalFormat: 'ABA-0001',
    });
    expect(res.listingStatus).toBeNull();
    expect(res.listingStatusLabel).toBeNull();
    expect(res.stateCode).toBeNull();
    expect(res.stateName).toBeNull();
    expect(res.stateEvidenceCategory).toBeNull();
    expect(res.incorporationYear).toBeNull();
    expect(res.companyClassification).toBeNull();
    expect(res.companyClassificationLabel).toBeNull();
    expect(res.industryCode).toBeNull();
    expect(res.industryDivisionCode).toBeNull();
    expect(res.industryDivisionDescription).toBeNull();
    expect(res.diagnostics).toHaveLength(0);
  });

  it('does not downgrade or emit diagnostics for lowercase normalization or edge ASCII whitespace', () => {
    const lowerCin = validateSingleIdentifier('  u74900dl2018ptc000001\t', { currentYear: 2026 });
    expect(lowerCin.status).toBe('VALID_FORMAT');
    expect(lowerCin.rawInput).toBe('  u74900dl2018ptc000001\t');
    expect(lowerCin.normalizedInput).toBe('U74900DL2018PTC000001');
    expect(lowerCin.diagnostics).toHaveLength(0);

    const lowerLlpin = validateSingleIdentifier('aba-0007');
    expect(lowerLlpin.status).toBe('VALID_FORMAT');
    expect(lowerLlpin.rawInput).toBe('aba-0007');
    expect(lowerLlpin.normalizedInput).toBe('ABA-0007');
    expect(lowerLlpin.diagnostics).toHaveLength(0);
    expect(lowerLlpin.listingStatus).toBeNull();
    expect(lowerLlpin.stateCode).toBeNull();
    expect(lowerLlpin.incorporationYear).toBeNull();
  });

  it('keeps VALID_FORMAT for BOM/zero-width/edge NBSP and downgrades internal whitespace to CHECK', () => {
    const invisible = validateSingleIdentifier('\uFEFFU74900DL2018PTC000001\u200B', {
      currentYear: 2026,
    });
    expect(invisible.status).toBe('VALID_FORMAT');
    expect(invisible.diagnostics.map((d) => d.code)).toEqual(['INVISIBLE_WHITESPACE_STRIPPED']);

    const internalSpaces = validateSingleIdentifier('U74900 DL 2018 PTC 000001', {
      currentYear: 2026,
    });
    expect(internalSpaces.status).toBe('CHECK');
    expect(internalSpaces.rawInput).toBe('U74900 DL 2018 PTC 000001');
    expect(internalSpaces.diagnostics.map((d) => d.code)).toContain('INPUT_WHITESPACE_CLEANED');
  });

  it('flags malformed lengths and invalid character positions as INVALID', () => {
    const shortCin = validateSingleIdentifier('U74900DL2018PTC00001');
    expect(shortCin.status).toBe('INVALID');
    expect(shortCin.diagnostics.map((d) => d.code)).toContain('CIN_INVALID_LENGTH');

    const badPositions = validateSingleIdentifier('X74A00D120A8P1C00000Z');
    expect(badPositions.status).toBe('INVALID');
    const codes = badPositions.diagnostics.map((d) => d.code);
    expect(codes).toContain('CIN_INVALID_LISTING_STATUS');
    expect(codes).toContain('CIN_INVALID_INDUSTRY_FORMAT');
    expect(codes).toContain('CIN_INVALID_STATE_FORMAT');
    expect(codes).toContain('CIN_INVALID_YEAR_FORMAT');
    expect(codes).toContain('CIN_INVALID_CLASS_FORMAT');
    expect(codes).toContain('CIN_INVALID_REG_NUMBER');

    const punctuationInCin = validateSingleIdentifier('U74900.MH2018PTC00001');
    expect(punctuationInCin.status).toBe('INVALID');
    expect(punctuationInCin.normalizedInput).toBe('U74900.MH2018PTC00001');
  });

  it('handles state codes according to evidence tier: current, historical, unverified alias, and unknown', () => {
    // Confirmed historical OR, UR, TG preserve modern-equivalent hints (VALID_FORMAT + INFO)
    const historicalMappings: ReadonlyArray<readonly [string, string]> = [
      ['OR', 'OD'],
      ['UR', 'UT'],
      ['TG', 'TS'],
    ];

    for (const [legacyCode, modernCode] of historicalMappings) {
      const res = validateSingleIdentifier(`U74900${legacyCode}2015PTC000001`, {
        currentYear: 2026,
      });
      expect(res.status).toBe('VALID_FORMAT');
      expect(res.stateEvidenceCategory).toBe('HISTORICAL_SECONDARY_SUPPORTED');
      const stateDiag = res.diagnostics.find((d) => d.code === 'CIN_HISTORICAL_STATE_CODE');
      expect(stateDiag).toBeDefined();
      expect(stateDiag?.severity).toBe('INFO');
      expect(stateDiag?.hint).toContain(modernCode);
    }

    // Historical DD and DN return VALID_FORMAT + INFO without claiming DH as modern equivalent
    for (const historicalUtCode of ['DD', 'DN'] as const) {
      const res = validateSingleIdentifier(`U74900${historicalUtCode}2015PTC000001`, {
        currentYear: 2026,
      });
      expect(res.status).toBe('VALID_FORMAT');
      expect(res.stateEvidenceCategory).toBe('HISTORICAL_SECONDARY_SUPPORTED');
      const stateDiag = res.diagnostics.find((d) => d.code === 'CIN_HISTORICAL_STATE_CODE');
      expect(stateDiag).toBeDefined();
      expect(stateDiag?.severity).toBe('INFO');
      expect(stateDiag?.hint).toBeUndefined();
      expect(stateDiag?.message).not.toContain('DH');
    }

    // Unverified MCA-documented abbreviations & aliases -> CHECK
    for (const code of ['CG', 'UK', 'DH', 'LA', 'LD', 'LH', 'UA']) {
      const res = validateSingleIdentifier(`U74900${code}2020PTC000001`, { currentYear: 2026 });
      expect(res.status).toBe('CHECK');
      expect(res.stateEvidenceCategory).toBe('UNVERIFIED_ALIAS');
      expect(res.diagnostics.map((d) => d.code)).toContain('CIN_UNVERIFIED_STATE_CODE');
    }

    // Completely unknown 2-letter alphabetic state -> CHECK (never INVALID)
    const unknownState = validateSingleIdentifier('U74900ZZ2020PTC000001', { currentYear: 2026 });
    expect(unknownState.status).toBe('CHECK');
    expect(unknownState.stateEvidenceCategory).toBe('UNRECOGNIZED');
    expect(unknownState.diagnostics.map((d) => d.code)).toContain('CIN_UNRECOGNIZED_STATE_CODE');
  });

  it('handles unknown classification codes and unknown NIC divisions as CHECK, not INVALID', () => {
    const unknownClass = validateSingleIdentifier('U62011MH2020XYZ000001', { currentYear: 2026 });
    expect(unknownClass.status).toBe('CHECK');
    expect(unknownClass.diagnostics.map((d) => d.code)).toContain('CIN_UNRECOGNIZED_CLASSIFICATION');

    const unknownNic = validateSingleIdentifier('U04999MH2020PTC000001', { currentYear: 2026 });
    expect(unknownNic.status).toBe('CHECK');
    expect(unknownNic.diagnostics.map((d) => d.code)).toContain('CIN_UNRECOGNIZED_NIC_DIVISION');

    const placeholderNic = validateSingleIdentifier('U00000MH2020PTC000001', { currentYear: 2026 });
    expect(placeholderNic.status).toBe('CHECK');
    expect(placeholderNic.diagnostics.map((d) => d.code)).toContain(
      'CIN_PLACEHOLDER_INDUSTRY_CODE',
    );

    // NIC-2004 historical division 40 & 67 remain VALID_FORMAT
    const nic2004 = validateSingleIdentifier('U40100MH2006PTC000001', { currentYear: 2026 });
    expect(nic2004.status).toBe('VALID_FORMAT');
    expect(nic2004.industryDivisionDescription).toContain('NIC-2004');
  });

  it('validates incorporation year dynamically: future year INVALID, pre-1857 CHECK, 1857-1912 VALID_FORMAT', () => {
    const dynamicCurrentYear = new Date().getFullYear();

    const futureDefaultClock = validateSingleIdentifier(
      `U62011MH${dynamicCurrentYear + 1}PTC000001`,
    );
    expect(futureDefaultClock.status).toBe('INVALID');
    expect(futureDefaultClock.diagnostics.map((d) => d.code)).toContain('CIN_FUTURE_YEAR');

    const currentValid = validateSingleIdentifier(`U62011MH${dynamicCurrentYear}PTC000001`);
    expect(currentValid.status).toBe('VALID_FORMAT');

    const pre1857 = validateSingleIdentifier('U74900MH1856PLC000001', { currentYear: 2026 });
    expect(pre1857.status).toBe('CHECK');
    expect(pre1857.diagnostics.map((d) => d.code)).toContain('CIN_PRE_1857_OR_ANOMALOUS_YEAR');

    const year1857 = validateSingleIdentifier('U74900RJ1857PLC000001', { currentYear: 2026 });
    expect(year1857.status).toBe('VALID_FORMAT');
    expect(year1857.diagnostics.map((d) => d.code)).toContain('CIN_PRE_1913_HISTORICAL_YEAR');
  });

  it('flags OPC before 2014, listed private class, and zero serial numbers as CHECK', () => {
    const opc2013 = validateSingleIdentifier('U62011MH2013OPC000001', { currentYear: 2026 });
    expect(opc2013.status).toBe('CHECK');
    expect(opc2013.diagnostics.map((d) => d.code)).toContain('CIN_OPC_PRE_2014');

    const opc2014 = validateSingleIdentifier('U62011MH2014OPC000001', { currentYear: 2026 });
    expect(opc2014.status).toBe('VALID_FORMAT');

    const listedPtc = validateSingleIdentifier('L62011MH2018PTC000001', { currentYear: 2026 });
    expect(listedPtc.status).toBe('CHECK');
    expect(listedPtc.diagnostics.map((d) => d.code)).toContain('CIN_LISTED_PRIVATE_CLASS');

    const zeroCinSerial = validateSingleIdentifier('U62011MH2018PTC000000', { currentYear: 2026 });
    expect(zeroCinSerial.status).toBe('CHECK');
    expect(zeroCinSerial.diagnostics.map((d) => d.code)).toContain('CIN_ZERO_REGISTRATION_NUMBER');

    const zeroLlpinSeq = validateSingleIdentifier('ABA-0000');
    expect(zeroLlpinSeq.status).toBe('CHECK');
    expect(zeroLlpinSeq.diagnostics.map((d) => d.code)).toContain('LLPIN_ZERO_SEQUENCE');
  });

  it('normalizes unhyphenated LLPIN to AAA-1234 with CHECK status and keeps CIN metadata null', () => {
    const unhyphenated = validateSingleIdentifier('aba0042');
    expect(unhyphenated.status).toBe('CHECK');
    expect(unhyphenated.rawInput).toBe('aba0042');
    expect(unhyphenated.normalizedInput).toBe('ABA-0042');
    expect(unhyphenated.registrationNumber).toBe('0042');
    expect(unhyphenated.diagnostics.map((d) => d.code)).toEqual([
      'LLPIN_HYPHEN_NORMALIZED',
    ]);
    expect(unhyphenated.stateCode).toBeNull();
    expect(unhyphenated.incorporationYear).toBeNull();
    expect(unhyphenated.listingStatus).toBeNull();
  });

  it('detects narrow foreign identifier heuristic as out-of-scope INVALID', () => {
    const fcrn = validateSingleIdentifier('F00123');
    expect(fcrn.status).toBe('INVALID');
    expect(fcrn.identifierType).toBe('UNKNOWN');
    expect(fcrn.diagnostics.map((d) => d.code)).toContain('FOREIGN_ENTITY_OUT_OF_SCOPE');

    const hyphenForeign = validateSingleIdentifier('F-01234');
    expect(hyphenForeign.status).toBe('INVALID');
    expect(hyphenForeign.diagnostics.map((d) => d.code)).toContain('FOREIGN_ENTITY_OUT_OF_SCOPE');

    // Should NOT broaden foreign heuristic to unrelated strings
    const nonForeign = validateSingleIdentifier('F12');
    expect(nonForeign.status).toBe('INVALID');
    expect(nonForeign.diagnostics.map((d) => d.code)).toContain('UNKNOWN_IDENTIFIER_FORMAT');
  });

  it('handles batch duplicates: 1st keeps individual status, 2nd+ becomes CHECK unless INVALID', () => {
    const input = [
      'U74900MH2018PTC000001',
      'u74900mh2018ptc000001', // duplicate of row 1
      'ABA-0001',
      'ABA0001', // duplicate of ABA-0001 after canonical normalization
      'BAD-ID',
      'BAD-ID', // duplicate INVALID stays INVALID
    ].join('\n');

    const batch = validateBatch(input, { currentYear: 2026 });

    expect(batch.results).toHaveLength(6);
    expect(batch.summary.validFormatCount).toBe(2);
    expect(batch.summary.checkCount).toBe(2);
    expect(batch.summary.invalidCount).toBe(2);
    expect(batch.summary.duplicateRowsCount).toBe(6);
    expect(batch.summary.uniqueDuplicateIdentifiersCount).toBe(3);

    // 1st CIN retains VALID_FORMAT, carries duplicate metadata
    expect(batch.results[0]?.status).toBe('VALID_FORMAT');
    expect(batch.results[0]?.isDuplicate).toBe(true);
    expect(batch.results[0]?.occurrenceIndex).toBe(1);
    expect(batch.results[0]?.duplicateCount).toBe(2);

    // 2nd CIN becomes CHECK with BATCH_DUPLICATE_IDENTIFIER
    expect(batch.results[1]?.status).toBe('CHECK');
    expect(batch.results[1]?.rawInput).toBe('u74900mh2018ptc000001');
    expect(batch.results[1]?.occurrenceIndex).toBe(2);
    expect(batch.results[1]?.diagnostics.map((d) => d.code)).toContain(
      'BATCH_DUPLICATE_IDENTIFIER',
    );

    // 2nd LLPIN (unhyphenated) has both hyphen & duplicate warnings
    expect(batch.results[3]?.status).toBe('CHECK');
    expect(batch.results[3]?.normalizedInput).toBe('ABA-0001');
    expect(batch.results[3]?.diagnostics.map((d) => d.code)).toEqual([
      'LLPIN_HYPHEN_NORMALIZED',
      'BATCH_DUPLICATE_IDENTIFIER',
    ]);

    // 2nd INVALID stays INVALID (no duplicate warning downgrade)
    expect(batch.results[5]?.status).toBe('INVALID');
    expect(batch.results[5]?.isDuplicate).toBe(true);
    expect(batch.results[5]?.occurrenceIndex).toBe(2);
  });

  it('handles empty input, whitespace-only batches, and 3+ duplicate occurrences cleanly', () => {
    const emptySingle = validateSingleIdentifier('   ');
    expect(emptySingle.status).toBe('INVALID');
    expect(emptySingle.identifierType).toBe('UNKNOWN');

    const emptyBatch = validateBatch('\n   \r\n\t\n');
    expect(emptyBatch.results).toHaveLength(0);
    expect(emptyBatch.summary.totalNonBlankLines).toBe(0);
    expect(emptyBatch.summary.blankLinesSkipped).toBe(4);

    const tripleDup = validateBatch(
      'L62011MH2019PLC000001\nl62011mh2019plc000001\nL62011MH2019PLC000001',
      { currentYear: 2026 },
    );
    expect(tripleDup.results).toHaveLength(3);
    expect(tripleDup.summary.validFormatCount).toBe(1);
    expect(tripleDup.summary.checkCount).toBe(2);
    expect(tripleDup.summary.duplicateRowsCount).toBe(3);
    expect(tripleDup.summary.uniqueDuplicateIdentifiersCount).toBe(1);
    expect(tripleDup.results[2]?.occurrenceIndex).toBe(3);
    expect(tripleDup.results[2]?.duplicateCount).toBe(3);
  });
});
