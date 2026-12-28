import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Table2,
  X,
} from 'lucide-react';
import type { ValidationResult } from '../../domain';
import type {
  PaginatedResults,
  SortDirection,
  SortField,
  StatusFilter,
  TypeFilter,
} from '../../utils/resultFilters';
import { Card } from '../ui/Card';
import { EmptyState } from './EmptyState';
import { ResultFilters } from './ResultFilters';
import { ResultMobileCard, ResultTableRow } from './ResultRow';

const PAGE_SIZE_OPTIONS = [25, 50, 100, 250] as const;

interface ResultsTableProps {
  readonly allResults: readonly ValidationResult[];
  readonly visibleResults: readonly ValidationResult[];
  readonly paginated: PaginatedResults;
  readonly statusFilter: StatusFilter;
  readonly typeFilter: TypeFilter;
  readonly searchQuery: string;
  readonly sortField: SortField;
  readonly sortDirection: SortDirection;
  readonly expandedLineNumbers: ReadonlySet<number>;
  readonly exportNotice?: string | null;
  readonly onDismissExportNotice?: () => void;
  readonly onStatusFilterChange: (next: StatusFilter) => void;
  readonly onTypeFilterChange: (next: TypeFilter) => void;
  readonly onSearchQueryChange: (next: string) => void;
  readonly onSortChange: (field: SortField) => void;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (pageSize: number) => void;
  readonly onResetFilters: () => void;
  readonly onExportAll: () => void;
  readonly onExportFiltered: () => void;
  readonly onToggleExpand: (lineNumber: number) => void;
}

function SortableHeader({
  label,
  field,
  activeField,
  direction,
  onSort,
}: {
  readonly label: string;
  readonly field: SortField;
  readonly activeField: SortField;
  readonly direction: SortDirection;
  readonly onSort: (field: SortField) => void;
}) {
  const isActive = activeField === field;
  const Icon = !isActive
    ? ArrowUpDown
    : direction === 'asc'
      ? ArrowUp
      : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      aria-label={`Sort by ${label} (${isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'unsorted'})`}
      className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold tracking-wider uppercase transition-colors hover:text-cyan-300 focus-visible:text-cyan-300 focus-visible:outline-none ${
        isActive ? 'text-cyan-300' : 'text-slate-400'
      }`}
    >
      <span>{label}</span>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}

/**
 * Dark-theme responsive Results Explorer with sorting, pagination for large batches,
 * filters, export controls, desktop table, and mobile cards.
 */
export function ResultsTable({
  allResults,
  visibleResults,
  paginated,
  statusFilter,
  typeFilter,
  searchQuery,
  sortField,
  sortDirection,
  expandedLineNumbers,
  exportNotice,
  onDismissExportNotice,
  onStatusFilterChange,
  onTypeFilterChange,
  onSearchQueryChange,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onResetFilters,
  onExportAll,
  onExportFiltered,
  onToggleExpand,
}: ResultsTableProps) {
  const isFiltered =
    statusFilter !== 'ALL' || typeFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#081022] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Table2 className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">Results Explorer</h2>
          {isFiltered && (
            <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
              Filtered
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
          {paginated.totalItems > 0 && (
            <span>
              Rows {paginated.startIndex}–{paginated.endIndex} of{' '}
              {paginated.totalItems.toLocaleString()}
            </span>
          )}
          <span className="text-slate-600">|</span>
          <span>
            {allResults.length.toLocaleString()} total{' '}
            {allResults.length === 1 ? 'row' : 'rows'}
          </span>
        </div>
      </div>

      {exportNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 border-b border-emerald-500/25 bg-emerald-950/35 px-4 py-2 text-xs text-emerald-200 sm:px-5"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{exportNotice}</span>
          </div>
          {onDismissExportNotice && (
            <button
              type="button"
              onClick={onDismissExportNotice}
              aria-label="Dismiss export notice"
              className="cursor-pointer rounded p-0.5 text-emerald-300 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <ResultFilters
        statusFilter={statusFilter}
        typeFilter={typeFilter}
        searchQuery={searchQuery}
        visibleCount={visibleResults.length}
        totalCount={allResults.length}
        onStatusFilterChange={onStatusFilterChange}
        onTypeFilterChange={onTypeFilterChange}
        onSearchQueryChange={onSearchQueryChange}
        onResetFilters={onResetFilters}
        onExportAll={onExportAll}
        onExportFiltered={onExportFiltered}
      />

      {visibleResults.length === 0 ? (
        <EmptyState mode="no-matches" onResetFilters={onResetFilters} />
      ) : (
        <>
          {/* Tablet & Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                Validated Indian CIN and LLPIN format results
              </caption>
              <thead>
                <tr className="border-b border-slate-800 bg-[#070e1d] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    <SortableHeader
                      label="Status"
                      field="status"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={onSortChange}
                    />
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    <SortableHeader
                      label="Identifier"
                      field="identifier"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={onSortChange}
                    />
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    <SortableHeader
                      label="Type"
                      field="type"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={onSortChange}
                    />
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    Listing
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    State / UT
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    <SortableHeader
                      label="Year"
                      field="year"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={onSortChange}
                    />
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    Classification
                  </th>
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    Diagnostics
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right lg:px-4">
                    <SortableHeader
                      label="Line"
                      field="lineNumber"
                      activeField={sortField}
                      direction={sortDirection}
                      onSort={onSortChange}
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginated.items.map((result) => (
                  <ResultTableRow
                    key={result.lineNumber}
                    result={result}
                    isExpanded={expandedLineNumbers.has(result.lineNumber)}
                    onToggleExpand={onToggleExpand}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Stack */}
          <div className="md:hidden">
            {paginated.items.map((result) => (
              <ResultMobileCard
                key={result.lineNumber}
                result={result}
                isExpanded={expandedLineNumbers.has(result.lineNumber)}
                onToggleExpand={onToggleExpand}
              />
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 bg-[#081022] px-4 py-3 text-xs text-slate-300 sm:px-5">
            <div className="flex items-center gap-2">
              <label htmlFor="page-size-select" className="text-slate-400">
                Rows per page:
              </label>
              <select
                id="page-size-select"
                value={paginated.pageSize}
                onChange={(event) => onPageSizeChange(Number(event.target.value))}
                className="cursor-pointer rounded-lg border border-slate-700 bg-[#0d1930] px-2 py-1 text-xs font-medium text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPageChange(paginated.currentPage - 1)}
                disabled={paginated.currentPage <= 1}
                aria-label="Previous page"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prev
              </button>

              <span className="px-1.5 text-xs text-slate-300 tabular-nums">
                Page <strong className="text-white">{paginated.currentPage}</strong> of{' '}
                <strong className="text-white">{paginated.totalPages}</strong>
              </span>

              <button
                type="button"
                onClick={() => onPageChange(paginated.currentPage + 1)}
                disabled={paginated.currentPage >= paginated.totalPages}
                aria-label="Next page"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
