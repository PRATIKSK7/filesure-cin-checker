import { normalizeBatchInput, normalizeLine } from '../normalizers/inputNormalizer';
import { classifyCandidate } from '../parsers/classifier';
import type {
  BatchValidationResult,
  NormalizedLine,
  ValidationDiagnostic,
  ValidationOptions,
  ValidationResult,
  ValidationStatus,
} from '../types/identifier';
import { validateCin } from '../validators/cinValidator';
import { validateLlpin } from '../validators/llpinValidator';

/**
 * Resolves overall validation status strictly by severity precedence:
 * ERROR -> INVALID, else WARNING -> CHECK, else VALID_FORMAT.
 */
export function resolveValidationStatus(
  diagnostics: readonly ValidationDiagnostic[],
): ValidationStatus {
  let hasWarning = false;

  for (let i = 0; i < diagnostics.length; i++) {
    const item = diagnostics[i];
    if (!item) continue;

    if (item.severity === 'ERROR') {
      return 'INVALID';
    }
    if (item.severity === 'WARNING') {
      hasWarning = true;
    }
  }

  return hasWarning ? 'CHECK' : 'VALID_FORMAT';
}

function evaluateNormalizedLine(
  line: NormalizedLine,
  options?: ValidationOptions,
): ValidationResult {
  const classification = classifyCandidate(line.normalizedInput);

  if (classification.kind === 'FOREIGN_HEURISTIC') {
    const diagnostics: ValidationDiagnostic[] = [
      ...line.diagnostics,
      {
        code: 'FOREIGN_ENTITY_OUT_OF_SCOPE',
        severity: 'ERROR',
        target: 'GENERAL',
        message: 'Foreign entity identifiers (FCRN/FLLPIN) are outside domestic CIN/LLPIN format scope.',
        hint: 'Only 21-character domestic CINs and AAA-1234 domestic LLPINs are supported.',
      },
    ];

    return {
      rawInput: line.rawInput,
      normalizedInput: classification.normalizedInput,
      lineNumber: line.lineNumber,
      identifierType: 'UNKNOWN',
      status: resolveValidationStatus(diagnostics),
      parsedSegments: null,
      diagnostics,
      isDuplicate: false,
      duplicateCount: 1,
      occurrenceIndex: 1,
      listingStatus: null,
      listingStatusLabel: null,
      stateCode: null,
      stateName: null,
      stateEvidenceCategory: null,
      incorporationYear: null,
      companyClassification: null,
      companyClassificationLabel: null,
      industryCode: null,
      industryDivisionCode: null,
      industryDivisionDescription: null,
      registrationNumber: null,
    };
  }

  if (
    classification.kind === 'LLPIN_CANONICAL' ||
    classification.kind === 'LLPIN_UNHYPHENATED' ||
    classification.kind === 'LLPIN_MALFORMED'
  ) {
    const parsedSegments =
      classification.kind === 'LLPIN_MALFORMED' ? null : classification.segments;
    const llpinEval = validateLlpin(parsedSegments);
    const diagnostics: ValidationDiagnostic[] = [...line.diagnostics, ...llpinEval.diagnostics];

    // Strict LLPIN non-inference: all CIN-only fields remain null.
    return {
      rawInput: line.rawInput,
      normalizedInput: classification.normalizedInput,
      lineNumber: line.lineNumber,
      identifierType: 'LLPIN',
      status: resolveValidationStatus(diagnostics),
      parsedSegments,
      diagnostics,
      isDuplicate: false,
      duplicateCount: 1,
      occurrenceIndex: 1,
      listingStatus: null,
      listingStatusLabel: null,
      stateCode: null,
      stateName: null,
      stateEvidenceCategory: null,
      incorporationYear: null,
      companyClassification: null,
      companyClassificationLabel: null,
      industryCode: null,
      industryDivisionCode: null,
      industryDivisionDescription: null,
      registrationNumber: llpinEval.registrationNumber,
    };
  }

  if (classification.kind === 'CIN_CANDIDATE') {
    const cinEval = validateCin(classification.normalizedInput, classification.segments, options);
    const diagnostics: ValidationDiagnostic[] = [...line.diagnostics, ...cinEval.diagnostics];

    return {
      rawInput: line.rawInput,
      normalizedInput: classification.normalizedInput,
      lineNumber: line.lineNumber,
      identifierType: 'CIN',
      status: resolveValidationStatus(diagnostics),
      parsedSegments: classification.segments,
      diagnostics,
      isDuplicate: false,
      duplicateCount: 1,
      occurrenceIndex: 1,
      listingStatus: cinEval.listingStatus,
      listingStatusLabel: cinEval.listingStatusLabel,
      stateCode: cinEval.stateCode,
      stateName: cinEval.stateName,
      stateEvidenceCategory: cinEval.stateEvidenceCategory,
      incorporationYear: cinEval.incorporationYear,
      companyClassification: cinEval.companyClassification,
      companyClassificationLabel: cinEval.companyClassificationLabel,
      industryCode: cinEval.industryCode,
      industryDivisionCode: cinEval.industryDivisionCode,
      industryDivisionDescription: cinEval.industryDivisionDescription,
      registrationNumber: cinEval.registrationNumber,
    };
  }

  // Fallback UNKNOWN
  const diagnostics: ValidationDiagnostic[] = [
    ...line.diagnostics,
    {
      code: 'UNKNOWN_IDENTIFIER_FORMAT',
      severity: 'ERROR',
      target: 'GENERAL',
      message: 'Identifier does not match the 21-character CIN or AAA-1234 LLPIN format.',
    },
  ];

  return {
    rawInput: line.rawInput,
    normalizedInput: classification.normalizedInput,
    lineNumber: line.lineNumber,
    identifierType: 'UNKNOWN',
    status: resolveValidationStatus(diagnostics),
    parsedSegments: null,
    diagnostics,
    isDuplicate: false,
    duplicateCount: 1,
    occurrenceIndex: 1,
    listingStatus: null,
    listingStatusLabel: null,
    stateCode: null,
    stateName: null,
    stateEvidenceCategory: null,
    incorporationYear: null,
    companyClassification: null,
    companyClassificationLabel: null,
    industryCode: null,
    industryDivisionCode: null,
    industryDivisionDescription: null,
    registrationNumber: null,
  };
}

/**
 * Validates a single identifier string. Blank strings return an INVALID UNKNOWN result.
 */
export function validateSingleIdentifier(
  rawInput: string,
  options?: ValidationOptions,
): ValidationResult {
  const normalized = normalizeLine(rawInput, 1);
  if (normalized.normalizedInput.length === 0) {
    const diagnostics: ValidationDiagnostic[] = [
      {
        code: 'UNKNOWN_IDENTIFIER_FORMAT',
        severity: 'ERROR',
        target: 'GENERAL',
        message: 'Identifier is empty; provide a 21-character CIN or AAA-1234 LLPIN.',
      },
    ];
    return {
      rawInput,
      normalizedInput: '',
      lineNumber: 1,
      identifierType: 'UNKNOWN',
      status: 'INVALID',
      parsedSegments: null,
      diagnostics,
      isDuplicate: false,
      duplicateCount: 1,
      occurrenceIndex: 1,
      listingStatus: null,
      listingStatusLabel: null,
      stateCode: null,
      stateName: null,
      stateEvidenceCategory: null,
      incorporationYear: null,
      companyClassification: null,
      companyClassificationLabel: null,
      industryCode: null,
      industryDivisionCode: null,
      industryDivisionDescription: null,
      registrationNumber: null,
    };
  }

  return evaluateNormalizedLine(normalized, options);
}

/**
 * Validates a multi-line batch of CIN and LLPIN identifiers in O(N) time.
 */
export function validateBatch(
  rawText: string,
  options?: ValidationOptions,
): BatchValidationResult {
  const { lines, blankLinesSkipped } = normalizeBatchInput(rawText);

  const preliminaryResults: ValidationResult[] = new Array(lines.length);
  const totalCounts = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;

    const result = evaluateNormalizedLine(line, options);
    preliminaryResults[i] = result;
    totalCounts.set(
      result.normalizedInput,
      (totalCounts.get(result.normalizedInput) ?? 0) + 1,
    );
  }

  const seenOccurrences = new Map<string, number>();
  const finalResults: ValidationResult[] = new Array(preliminaryResults.length);

  let validFormatCount = 0;
  let checkCount = 0;
  let invalidCount = 0;
  let cinCount = 0;
  let llpinCount = 0;
  let unknownCount = 0;
  let duplicateRowsCount = 0;
  let uniqueDuplicateIdentifiersCount = 0;

  for (const [, count] of totalCounts) {
    if (count > 1) {
      uniqueDuplicateIdentifiersCount++;
    }
  }

  for (let i = 0; i < preliminaryResults.length; i++) {
    const row = preliminaryResults[i];
    if (!row) continue;

    const totalCount = totalCounts.get(row.normalizedInput) ?? 1;
    const occurrenceIndex = (seenOccurrences.get(row.normalizedInput) ?? 0) + 1;
    seenOccurrences.set(row.normalizedInput, occurrenceIndex);

    const isDuplicate = totalCount > 1;
    let finalRow: ValidationResult = row;

    if (isDuplicate) {
      duplicateRowsCount++;
      if (occurrenceIndex >= 2 && row.status !== 'INVALID') {
        const updatedDiagnostics: ValidationDiagnostic[] = [
          ...row.diagnostics,
          {
            code: 'BATCH_DUPLICATE_IDENTIFIER',
            severity: 'WARNING',
            target: 'BATCH',
            message: `Duplicate identifier (occurrence #${occurrenceIndex} of ${totalCount} in this batch).`,
          },
        ];
        finalRow = {
          ...row,
          isDuplicate: true,
          duplicateCount: totalCount,
          occurrenceIndex,
          diagnostics: updatedDiagnostics,
          status: resolveValidationStatus(updatedDiagnostics),
        };
      } else {
        finalRow = {
          ...row,
          isDuplicate: true,
          duplicateCount: totalCount,
          occurrenceIndex,
        };
      }
    }

    finalResults[i] = finalRow;

    if (finalRow.status === 'VALID_FORMAT') validFormatCount++;
    else if (finalRow.status === 'CHECK') checkCount++;
    else invalidCount++;

    if (finalRow.identifierType === 'CIN') cinCount++;
    else if (finalRow.identifierType === 'LLPIN') llpinCount++;
    else unknownCount++;
  }

  return {
    results: finalResults,
    summary: {
      totalNonBlankLines: finalResults.length,
      blankLinesSkipped,
      validFormatCount,
      checkCount,
      invalidCount,
      cinCount,
      llpinCount,
      unknownCount,
      duplicateRowsCount,
      uniqueDuplicateIdentifiersCount,
    },
  };
}
