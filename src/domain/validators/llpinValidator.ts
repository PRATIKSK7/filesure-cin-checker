import type { LlpinSegments, ValidationDiagnostic } from '../types/identifier';

export interface LlpinValidationOutput {
  readonly diagnostics: readonly ValidationDiagnostic[];
  readonly registrationNumber: string | null;
}

/**
 * Validates parsed LLPIN segments or malformed LLPIN-like candidates.
 * Never infers state, incorporation year, listing status, industry, or company classification.
 */
export function validateLlpin(segments: LlpinSegments | null): LlpinValidationOutput {
  if (segments === null) {
    return {
      registrationNumber: null,
      diagnostics: [
        {
          code: 'LLPIN_INVALID_FORMAT',
          severity: 'ERROR',
          target: 'LLPIN_PREFIX',
          message: 'Domestic LLPIN must follow AAA-1234 (3 letters, hyphen, 4 digits).',
          hint: 'Example structure: AAA-1234 (or AAA1234 without hyphen).',
        },
      ],
    };
  }

  const diagnostics: ValidationDiagnostic[] = [];

  if (!segments.hadHyphen) {
    diagnostics.push({
      code: 'LLPIN_HYPHEN_NORMALIZED',
      severity: 'WARNING',
      target: 'LLPIN_PREFIX',
      message: `Missing hyphen in LLPIN was normalized to canonical ${segments.canonicalFormat} format.`,
    });
  }

  if (segments.registrationNumber === '0000') {
    diagnostics.push({
      code: 'LLPIN_ZERO_SEQUENCE',
      severity: 'WARNING',
      target: 'LLPIN_REG_NUMBER',
      message: 'Sequential digits 0000 are atypical for LLPIN issuance; verify against MCA records.',
    });
  }

  return {
    diagnostics,
    registrationNumber: segments.registrationNumber,
  };
}
