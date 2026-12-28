import { Download, Search, X } from 'lucide-react';
import type { StatusFilter, TypeFilter } from '../../utils/resultFilters';

interface ResultFiltersProps {
  readonly statusFilter: StatusFilter;
  readonly typeFilter: TypeFilter;
  readonly searchQuery: string;
  readonly visibleCount: number;
  readonly totalCount: number;
  readonly onStatusFilterChange: (next: StatusFilter) => void;
  readonly onTypeFilterChange: (next: TypeFilter) => void;
  readonly onSearchQueryChange: (next: string) => void;
  readonly onResetFilters: () => void;
  readonly onExportAll: () => void;
  readonly onExportFiltered: () => void;
}

const STATUS_OPTIONS: ReadonlyArray<{ readonly value: StatusFilter; readonly label: string }> = [
  { value: 'ALL', label: 'All results' },
  { value: 'VALID_FORMAT', label: 'Valid format' },
  { value: 'CHECK', label: 'Needs review' },
  { value: 'INVALID', label: 'Invalid' },
];

const TYPE_OPTIONS: ReadonlyArray<{ readonly value: TypeFilter; readonly label: string }> = [
  { value: 'ALL', label: 'All types' },
  { value: 'CIN', label: 'CIN' },
  { value: 'LLPIN', label: 'LLPIN' },
  { value: 'UNKNOWN', label: 'Unknown' },
];

/**
 * Dark-theme Results Explorer filter, search, and CSV export toolbar.
 */
export function ResultFilters({
  statusFilter,
  typeFilter,
  searchQuery,
  visibleCount,
  totalCount,
  onStatusFilterChange,
  onTypeFilterChange,
  onSearchQueryChange,
  onResetFilters,
  onExportAll,
  onExportFiltered,
}: ResultFiltersProps) {
  const hasActiveFilters =
    statusFilter !== 'ALL' || typeFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-3 border-b border-slate-800/90 px-4 py-3.5 sm:px-5">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by validation status"
            className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-[#060c18] p-0.5"
          >
            {STATUS_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStatusFilterChange(option.value)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by identifier type"
            className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-[#060c18] p-0.5"
          >
            {TYPE_OPTIONS.map((option) => {
              const active = typeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onTypeFilterChange(option.value)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none ${
                    active
                      ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-400/40'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor="result-search-input" className="sr-only">
            Search by original or normalized identifier
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="result-search-input"
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search identifier..."
            className="block w-full rounded-lg border border-slate-700/90 bg-[#060c18] py-1.5 pr-8 pl-8 font-mono text-xs text-slate-100 transition-[border-color,box-shadow] placeholder:font-sans placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="tabular-nums">
            Showing <strong className="font-semibold text-white">{visibleCount}</strong> of{' '}
            <strong className="font-semibold text-white">{totalCount}</strong>{' '}
            {totalCount === 1 ? 'result' : 'results'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="cursor-pointer font-medium text-cyan-300 hover:text-cyan-200 focus-visible:underline focus-visible:outline-none"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportFiltered}
            disabled={visibleCount === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Export filtered ({visibleCount})
          </button>

          <button
            type="button"
            onClick={onExportAll}
            disabled={totalCount === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            Export all ({totalCount})
          </button>
        </div>
      </div>
    </div>
  );
}
