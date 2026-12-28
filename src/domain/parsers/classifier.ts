import type { CandidateClassification } from '../types/identifier';
import { CIN_LENGTH, parseCinSegments } from './cinParser';
import { parseCanonicalLlpin, parseUnhyphenatedLlpin } from './llpinParser';

/**
 * Narrow documented heuristic for foreign entity identifiers (FCRN / FLLPIN).
 * Must not be broadened without evidence.
 */
const FOREIGN_HEURISTIC_REGEX = /^F-?[0-9]{4,6}$/;
const CIN_LIKE_PREFIX_REGEX = /^[LU][0-9]/;
const CIN_LIKE_SHAPE_ALNUM_REGEX = /^[A-Z0-9]{18,24}$/;
const CIN_LIKE_EMBEDDED_BLOCK_REGEX = /[0-9]{4}[A-Z]{3}[0-9]{4,}/;
const MALFORMED_LLPIN_PATTERN_REGEX = /^[A-Z]{2,4}-?[0-9]{3,5}$/;
const SEVEN_CHAR_ALNUM_REGEX = /^[A-Z0-9]{7}$/;

/**
 * Deterministic top-to-bottom candidate classification (Section 5.2).
 * Guarantees a valid CIN can never be classified as an LLPIN or vice versa.
 */
export function classifyCandidate(normalizedInput: string): CandidateClassification {
  // 1. Foreign identifier heuristic (strictly narrow)
  if (FOREIGN_HEURISTIC_REGEX.test(normalizedInput)) {
    return {
      kind: 'FOREIGN_HEURISTIC',
      identifierType: 'UNKNOWN',
      normalizedInput,
    };
  }

  // 2. Canonical LLPIN (AAA-1234)
  const canonicalLlpin = parseCanonicalLlpin(normalizedInput);
  if (canonicalLlpin !== null) {
    return {
      kind: 'LLPIN_CANONICAL',
      identifierType: 'LLPIN',
      normalizedInput: canonicalLlpin.canonicalFormat,
      segments: canonicalLlpin,
    };
  }

  // 3. Unhyphenated LLPIN (AAA1234)
  const unhyphenatedLlpin = parseUnhyphenatedLlpin(normalizedInput);
  if (unhyphenatedLlpin !== null) {
    return {
      kind: 'LLPIN_UNHYPHENATED',
      identifierType: 'LLPIN',
      normalizedInput: unhyphenatedLlpin.canonicalFormat,
      segments: unhyphenatedLlpin,
    };
  }

  // 4. CIN-like candidate
  const isCinLength = normalizedInput.length === CIN_LENGTH;
  const isCinLikeLengthWithPrefix =
    normalizedInput.length >= 16 &&
    normalizedInput.length <= 25 &&
    CIN_LIKE_PREFIX_REGEX.test(normalizedInput);
  const isCinLikeAlnumShape =
    normalizedInput.length >= 18 &&
    normalizedInput.length <= 24 &&
    CIN_LIKE_SHAPE_ALNUM_REGEX.test(normalizedInput) &&
    CIN_LIKE_EMBEDDED_BLOCK_REGEX.test(normalizedInput);

  if (isCinLength || isCinLikeLengthWithPrefix || isCinLikeAlnumShape) {
    return {
      kind: 'CIN_CANDIDATE',
      identifierType: 'CIN',
      normalizedInput,
      segments: parseCinSegments(normalizedInput),
    };
  }

  // 5. Malformed LLPIN-like candidate
  const isShortHyphenated =
    normalizedInput.includes('-') &&
    normalizedInput.length >= 5 &&
    normalizedInput.length <= 10;
  const isLlpinLikeShape = MALFORMED_LLPIN_PATTERN_REGEX.test(normalizedInput);
  const isSevenCharAlnum =
    normalizedInput.length === 7 && SEVEN_CHAR_ALNUM_REGEX.test(normalizedInput);

  if (isShortHyphenated || isLlpinLikeShape || isSevenCharAlnum) {
    return {
      kind: 'LLPIN_MALFORMED',
      identifierType: 'LLPIN',
      normalizedInput,
    };
  }

  // 6. Unknown identifier fallback
  return {
    kind: 'UNKNOWN',
    identifierType: 'UNKNOWN',
    normalizedInput,
  };
}
