import type { CinSegments } from '../types/identifier';

export const CIN_LENGTH = 21;

/**
 * Pure positional parser for 21-character CIN candidates.
 * Does not perform reference-table or character-class validation.
 */
export function parseCinSegments(normalizedInput: string): CinSegments | null {
  if (normalizedInput.length !== CIN_LENGTH) {
    return null;
  }

  return {
    kind: 'CIN',
    listingStatus: normalizedInput.slice(0, 1),
    industryCode: normalizedInput.slice(1, 6),
    stateCode: normalizedInput.slice(6, 8),
    incorporationYear: normalizedInput.slice(8, 12),
    companyClassification: normalizedInput.slice(12, 15),
    registrationNumber: normalizedInput.slice(15, 21),
  };
}
