import type { LlpinSegments } from '../types/identifier';

const CANONICAL_LLPIN_REGEX = /^([A-Z]{3})-([0-9]{4})$/;
const UNHYPHENATED_LLPIN_REGEX = /^([A-Z]{3})([0-9]{4})$/;

/**
 * Pure structural parser for canonical hyphenated LLPINs (AAA-1234).
 */
export function parseCanonicalLlpin(normalizedInput: string): LlpinSegments | null {
  const match = CANONICAL_LLPIN_REGEX.exec(normalizedInput);
  if (!match || match[1] === undefined || match[2] === undefined) {
    return null;
  }

  const prefix = match[1];
  const registrationNumber = match[2];

  return {
    kind: 'LLPIN',
    prefix,
    registrationNumber,
    hadHyphen: true,
    canonicalFormat: `${prefix}-${registrationNumber}`,
  };
}

/**
 * Pure structural parser for unhyphenated LLPIN variants (AAA1234).
 */
export function parseUnhyphenatedLlpin(normalizedInput: string): LlpinSegments | null {
  const match = UNHYPHENATED_LLPIN_REGEX.exec(normalizedInput);
  if (!match || match[1] === undefined || match[2] === undefined) {
    return null;
  }

  const prefix = match[1];
  const registrationNumber = match[2];

  return {
    kind: 'LLPIN',
    prefix,
    registrationNumber,
    hadHyphen: false,
    canonicalFormat: `${prefix}-${registrationNumber}`,
  };
}
