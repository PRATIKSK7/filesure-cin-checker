import type {
  IdentifierType,
  ValidationDiagnostic,
  ValidationResult,
  ValidationStatus,
} from '../domain';

export type StatusFilter = 'ALL' | ValidationStatus;
export type TypeFilter = 'ALL' | IdentifierType;

export type SortField = 'lineNumber' | 'status' | 'identifier' | 'type' | 'year';
export type SortDirection = 'asc' | 'desc';

export interface DiagnosticSummaryCounts {
  readonly errorCount: number;
  readonly warningCount: number;
  readonly infoCount: number;
}

export interface PaginatedResults {
  readonly items: readonly ValidationResult[];
  readonly currentPage: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndex: number;
}

const STATUS_SORT_ORDER: Record<ValidationStatus, number> = {
  INVALID: 0,
  CHECK: 1,
  VALID_FORMAT: 2,
};

/**
 * Pure filter helper operating strictly on existing ValidationResult rows without re-validating or mutating.
 */
export function filterValidationResults(
  results: readonly ValidationResult[],
  statusFilter: StatusFilter,
  typeFilter: TypeFilter,
  searchQuery: string,
): readonly ValidationResult[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  if (statusFilter === 'ALL' && typeFilter === 'ALL' && normalizedQuery.length === 0) {
    return results;
  }

  return results.filter((row) => {
    if (statusFilter !== 'ALL' && row.status !== statusFilter) {
      return false;
    }
    if (typeFilter !== 'ALL' && row.identifierType !== typeFilter) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const rawMatch = row.rawInput.toLowerCase().includes(normalizedQuery);
      const normalizedMatch = row.normalizedInput.toLowerCase().includes(normalizedQuery);
      if (!rawMatch && !normalizedMatch) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Pure non-mutating sort helper supporting line number, status, identifier, type, and year.
 */
export function sortValidationResults(
  results: readonly ValidationResult[],
  sortField: SortField,
  sortDirection: SortDirection,
): readonly ValidationResult[] {
  if (sortField === 'lineNumber' && sortDirection === 'asc') {
    return results;
  }

  const multiplier = sortDirection === 'asc' ? 1 : -1;
  const copy = [...results];

  copy.sort((a, b) => {
    let cmp = 0;

    switch (sortField) {
      case 'lineNumber':
        cmp = a.lineNumber - b.lineNumber;
        break;
      case 'status':
        cmp = STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status];
        break;
      case 'identifier':
        cmp = a.normalizedInput.localeCompare(b.normalizedInput);
        break;
      case 'type':
        cmp = a.identifierType.localeCompare(b.identifierType);
        break;
      case 'year': {
        const yearA = a.incorporationYear ?? (sortDirection === 'asc' ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER);
        const yearB = b.incorporationYear ?? (sortDirection === 'asc' ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER);
        cmp = yearA - yearB;
        break;
      }
    }

    if (cmp !== 0) {
      return cmp * multiplier;
    }
    return a.lineNumber - b.lineNumber;
  });

  return copy;
}

/**
 * Pure pagination helper slicing sorted/filtered results without ever truncating underlying data.
 */
export function paginateResults(
  results: readonly ValidationResult[],
  requestedPage: number,
  pageSize: number,
): PaginatedResults {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = results.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);

  if (totalItems === 0) {
    return {
      items: [],
      currentPage: 1,
      pageSize: safePageSize,
      totalItems: 0,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
    };
  }

  const startOffset = (currentPage - 1) * safePageSize;
  const endOffset = Math.min(startOffset + safePageSize, totalItems);

  return {
    items: results.slice(startOffset, endOffset),
    currentPage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    startIndex: startOffset + 1,
    endIndex: endOffset,
  };
}

/**
 * Summarizes actual diagnostic counts by severity for a single result row.
 */
export function countDiagnosticsBySeverity(
  diagnostics: readonly ValidationDiagnostic[],
): DiagnosticSummaryCounts {
  let errorCount = 0;
  let warningCount = 0;
  let infoCount = 0;

  for (let i = 0; i < diagnostics.length; i++) {
    const item = diagnostics[i];
    if (!item) continue;
    if (item.severity === 'ERROR') errorCount++;
    else if (item.severity === 'WARNING') warningCount++;
    else infoCount++;
  }

  return { errorCount, warningCount, infoCount };
}
