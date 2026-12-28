import type {
  NormalizationBatchOutput,
  NormalizedLine,
  ValidationDiagnostic,
} from '../types/identifier';

const ZERO_WIDTH_AND_BOM_REGEX = /\uFEFF|[\u200B-\u200D]|\u2060/g;
const NBSP_REGEX = /\u00A0/g;
const EDGE_NBSP_CHECK_REGEX = /(?:^[ \t\u00A0]*\u00A0|\u00A0[ \t\u00A0]*$)/;
const EDGE_ASCII_WHITESPACE_REGEX = /^[ \t]+|[ \t]+$/g;
const INTERNAL_ASCII_WHITESPACE_REGEX = /[ \t]+/g;
const LOWERCASE_ASCII_REGEX = /[a-z]/;

/**
 * Normalizes a single raw input line while strictly preserving rawInput untouched.
 *
 * Diagnostic rules (docs/VALIDATION_SPECIFICATION.md Section 5.1):
 * - Leading/trailing ASCII spaces & tabs: trimmed silently (no diagnostic).
 * - BOM / zero-width chars / leading-or-trailing NBSP: INFO (INVISIBLE_WHITESPACE_STRIPPED).
 * - Lowercase ASCII letters: uppercased silently (no diagnostic).
 * - Internal ASCII spaces, tabs, or internal NBSP: stripped, WARNING (INPUT_WHITESPACE_CLEANED).
 * - Arbitrary punctuation/symbols: never removed.
 */
export function normalizeLine(rawInput: string, lineNumber: number): NormalizedLine {
  const withoutZeroWidth = rawInput.replace(ZERO_WIDTH_AND_BOM_REGEX, '');
  const hadZeroWidthOrBom = withoutZeroWidth.length !== rawInput.length;

  const hadEdgeNbsp = EDGE_NBSP_CHECK_REGEX.test(withoutZeroWidth);
  const nbspAsSpace = withoutZeroWidth.replace(NBSP_REGEX, ' ');
  const trimmed = nbspAsSpace.replace(EDGE_ASCII_WHITESPACE_REGEX, '');

  const hadInvisibleOrEdgeNbspRemoved = hadZeroWidthOrBom || hadEdgeNbsp;

  const withoutInternalWhitespace = trimmed.replace(INTERNAL_ASCII_WHITESPACE_REGEX, '');
  const hadInternalWhitespaceRemoved = withoutInternalWhitespace.length !== trimmed.length;

  const hadLowercaseNormalized = LOWERCASE_ASCII_REGEX.test(withoutInternalWhitespace);
  const normalizedInput = hadLowercaseNormalized
    ? withoutInternalWhitespace.toUpperCase()
    : withoutInternalWhitespace;

  const diagnostics: ValidationDiagnostic[] = [];

  if (trimmed.length > 0) {
    if (hadInvisibleOrEdgeNbspRemoved) {
      diagnostics.push({
        code: 'INVISIBLE_WHITESPACE_STRIPPED',
        severity: 'INFO',
        target: 'INPUT',
        message:
          'Invisible formatting characters were removed during normalization; original input preserved.',
      });
    }

    if (hadInternalWhitespaceRemoved) {
      diagnostics.push({
        code: 'INPUT_WHITESPACE_CLEANED',
        severity: 'WARNING',
        target: 'INPUT',
        message: 'Internal whitespace was removed during normalization; verify source formatting.',
        hint: 'Official MCA CIN and LLPIN values do not contain spaces.',
      });
    }
  }

  return {
    lineNumber,
    rawInput,
    normalizedInput,
    hadInvisibleOrEdgeNbspRemoved,
    hadInternalWhitespaceRemoved,
    hadLowercaseNormalized,
    diagnostics,
  };
}

/**
 * Splits multi-line batch input by newline, normalizing every line and skipping blank lines.
 */
export function normalizeBatchInput(rawText: string): NormalizationBatchOutput {
  if (rawText.length === 0) {
    return { lines: [], blankLinesSkipped: 0 };
  }

  const rawLines = rawText.split(/\r?\n/);
  const lines: NormalizedLine[] = [];
  let blankLinesSkipped = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    if (rawLine === undefined) continue;

    const normalized = normalizeLine(rawLine, i + 1);
    if (normalized.normalizedInput.length === 0) {
      blankLinesSkipped++;
      continue;
    }

    lines.push(normalized);
  }

  return {
    lines,
    blankLinesSkipped,
  };
}
