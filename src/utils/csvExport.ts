import type { ValidationResult, ValidationStatus } from '../domain';
import { countDiagnosticsBySeverity } from './resultFilters';

export const CSV_EXPORT_HEADERS = [
  'Original Input',
  'Normalized Input',
  'Line Number',
  'Identifier Type',
  'Validation Status',
  'Duplicate',
  'Duplicate Occurrence',
  'Duplicate Count',
  'Listing Status',
  'State Code',
  'State Name',
  'Incorporation Year',
  'Company Classification',
  'Company Classification Label',
  'Industry Code',
  'Industry Division Code',
  'Industry Division Description',
  'Registration Number',
  'Error Count',
  'Warning Count',
  'Info Count',
  'Diagnostic Codes',
  'Diagnostic Messages',
] as const;

const FORMULA_INJECTION_REGEX = /^[\t\r ]*[=+\-@]/;

const STATUS_LABELS: Record<ValidationStatus, string> = {
  VALID_FORMAT: 'Valid format',
  CHECK: 'Needs checking',
  INVALID: 'Invalid',
};

/**
 * Protects exported user-controlled text cells against CSV formula injection in spreadsheet apps.
 * Never mutates the underlying ValidationResult or displayed UI value.
 */
export function sanitizeCsvFormulaCell(value: string): string {
  if (value.length === 0) return '';
  return FORMULA_INJECTION_REGEX.test(value) ? `'${value}` : value;
}

/**
 * Escapes a single CSV cell per RFC 4180 (quotes fields with commas, quotes, or newlines).
 */
export function escapeCsvCell(value: string): string {
  if (
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function serializeResultRow(result: ValidationResult): string {
  const counts = countDiagnosticsBySeverity(result.diagnostics);
  const diagnosticCodes = result.diagnostics.map((d) => d.code).join('; ');
  const diagnosticMessages = result.diagnostics
    .map((d) => `[${d.severity}] ${d.message}`)
    .join(' | ');

  const isCin = result.identifierType === 'CIN';
  const listingStatus =
    isCin && result.listingStatus !== null
      ? `${result.listingStatusLabel ?? result.listingStatus} (${result.listingStatus})`
      : '';

  const cells: readonly string[] = [
    sanitizeCsvFormulaCell(result.rawInput),
    sanitizeCsvFormulaCell(result.normalizedInput),
    String(result.lineNumber),
    result.identifierType === 'UNKNOWN' ? 'Unknown' : result.identifierType,
    STATUS_LABELS[result.status],
    result.isDuplicate ? 'Yes' : 'No',
    String(result.occurrenceIndex),
    String(result.duplicateCount),
    listingStatus,
    isCin ? (result.stateCode ?? '') : '',
    isCin ? (result.stateName ?? '') : '',
    isCin && result.incorporationYear !== null ? String(result.incorporationYear) : '',
    isCin ? (result.companyClassification ?? '') : '',
    isCin ? (result.companyClassificationLabel ?? '') : '',
    isCin ? (result.industryCode ?? '') : '',
    isCin ? (result.industryDivisionCode ?? '') : '',
    isCin ? (result.industryDivisionDescription ?? '') : '',
    result.registrationNumber ?? '',
    String(counts.errorCount),
    String(counts.warningCount),
    String(counts.infoCount),
    diagnosticCodes,
    sanitizeCsvFormulaCell(diagnosticMessages),
  ];

  return cells.map(escapeCsvCell).join(',');
}

export interface CsvBuildOptions {
  /** Prepends UTF-8 BOM (\uFEFF) for Excel Unicode compatibility (default: true). */
  readonly includeBom?: boolean;
}

/**
 * Serializes validation results into a UTF-8 RFC 4180 CSV string with formula-injection protection.
 */
export function buildValidationCsv(
  results: readonly ValidationResult[],
  options?: CsvBuildOptions,
): string {
  const includeBom = options?.includeBom ?? true;
  const headerLine = CSV_EXPORT_HEADERS.map(escapeCsvCell).join(',');
  const lines = [headerLine, ...results.map(serializeResultRow)];
  const body = lines.join('\r\n');
  return includeBom ? `\uFEFF${body}` : body;
}

/**
 * Triggers a local browser download for generated CSV content.
 */
export function downloadCsvContent(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
