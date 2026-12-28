import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FilterX,
  Info,
  Table2,
  XCircle,
} from 'lucide-react';
import { FileSureLogo } from '../brand/FileSureLogo';
import { Card } from '../ui/Card';

interface EmptyStateProps {
  readonly mode: 'initial' | 'no-matches';
  readonly onResetFilters?: () => void;
  readonly onLoadSampleAndFocus?: () => void;
}

/**
 * First-time user onboarding empty state (with status meanings, synthetic examples,
 * and 1-click sample loader) or zero-match filter state.
 */
export function EmptyState({
  mode,
  onResetFilters,
  onLoadSampleAndFocus,
}: EmptyStateProps) {
  if (mode === 'initial') {
    return (
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              <FileSureLogo size={20} />
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Results Explorer · How FileSure Works</span>
            </div>
            <h3 className="text-base font-semibold text-white">
              No identifiers validated yet
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">
              1. Paste CINs or LLPINs above (or import TXT/CSV). 2. Click{' '}
              <strong className="text-white">Validate Identifiers</strong>. 3. Inspect decoded
              segments, filter results, and export CSV reports—100% locally in your browser.
            </p>
            <p className="inline-flex items-start gap-1.5 text-[11px] text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400/80" aria-hidden="true" />
              <span>
                Structural format &amp; reference-table check only. Does not verify active MCA
                registration or legal existence.
              </span>
            </p>
          </div>

          {onLoadSampleAndFocus && (
            <button
              type="button"
              onClick={onLoadSampleAndFocus}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 transition-all hover:bg-cyan-500/25 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
            >
              <Database className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              Try Sample Data
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Valid Format
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              Matches canonical 21-char CIN or <code className="font-mono">AAA-1234</code> LLPIN
              syntax and confirmed reference codes.
            </p>
          </div>

          <div className="rounded-xl border border-amber-500/25 bg-amber-950/20 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Needs Review
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              Structurally plausible, but triggers warnings (unverified code, unhyphenated LLPIN,
              internal spaces, or batch duplicate).
            </p>
          </div>

          <div className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Invalid
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              Fails mandatory character-class syntax, length, dynamic future-year check, or is an
              out-of-scope foreign ID.
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070e1d] px-3 py-2 text-xs">
            <span className="text-slate-400">Synthetic CIN example:</span>
            <code className="font-mono font-semibold text-cyan-200">
              L62011MH2019PLC000001
            </code>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070e1d] px-3 py-2 text-xs">
            <span className="text-slate-400">Synthetic LLPIN example:</span>
            <code className="font-mono font-semibold text-violet-200">ABA-0001</code>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="px-5 py-8 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-slate-300">
        <FilterX className="h-4 w-4" aria-hidden="true" />
      </div>
      <h3 className="mt-2.5 text-sm font-semibold text-white">
        No results match the current filters
      </h3>
      <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
        Adjust the status filter, identifier type filter, or search query to inspect results from
        this batch.
      </p>
      {onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-3.5 inline-flex cursor-pointer items-center rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
        >
          Reset filters
        </button>
      )}
    </div>
  );
}
