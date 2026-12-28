import { ChevronDown, ChevronUp, CopyCheck } from 'lucide-react';
import type { ValidationResult } from '../../domain';
import { countDiagnosticsBySeverity } from '../../utils/resultFilters';
import { ResultDetails } from './ResultDetails';
import { StatusBadge } from './StatusBadge';

interface ResultRowProps {
  readonly result: ValidationResult;
  readonly isExpanded: boolean;
  readonly onToggleExpand: (lineNumber: number) => void;
}

function formatDiagnosticSummary(result: ValidationResult): string {
  const { errorCount, warningCount, infoCount } = countDiagnosticsBySeverity(
    result.diagnostics,
  );

  const parts: string[] = [];
  if (errorCount > 0) {
    parts.push(`${errorCount} ${errorCount === 1 ? 'error' : 'errors'}`);
  }
  if (warningCount > 0) {
    parts.push(`${warningCount} ${warningCount === 1 ? 'warning' : 'warnings'}`);
  }
  if (infoCount > 0) {
    parts.push(`${infoCount} ${infoCount === 1 ? 'note' : 'notes'}`);
  }

  return parts.length > 0 ? parts.join(', ') : 'No issues';
}

function formatTypeLabel(type: ValidationResult['identifierType']): string {
  if (type === 'UNKNOWN') return 'Unknown';
  return type;
}

/**
 * Dark-theme desktop/tablet table row pair with expandable diagnostic details.
 */
export function ResultTableRow({
  result,
  isExpanded,
  onToggleExpand,
}: ResultRowProps) {
  const showNormalized =
    result.normalizedInput.length > 0 && result.normalizedInput !== result.rawInput;
  const diagnosticSummary = formatDiagnosticSummary(result);
  const detailsRegionId = `result-details-desktop-${result.lineNumber}`;

  const listingCell =
    result.identifierType === 'CIN' ? result.listingStatus ?? '—' : '—';
  const stateCell =
    result.identifierType === 'CIN' ? result.stateCode ?? '—' : '—';
  const yearCell =
    result.identifierType === 'CIN' && result.incorporationYear !== null
      ? String(result.incorporationYear)
      : '—';
  const classCell =
    result.identifierType === 'CIN'
      ? result.companyClassification ?? '—'
      : '—';

  return (
    <>
      <tr
        className={`border-b border-slate-800/80 transition-colors ${
          isExpanded
            ? 'bg-cyan-500/[0.08]'
            : 'bg-transparent hover:bg-white/[0.03]'
        }`}
      >
        <td className="px-3 py-3 align-top lg:px-4">
          <StatusBadge status={result.status} />
        </td>

        <td className="max-w-xs px-3 py-3 align-top lg:px-4">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[13px] font-medium break-all text-white tabular-nums">
                {result.rawInput}
              </span>
              {result.isDuplicate && (
                <span
                  title={`Duplicate occurrence ${result.occurrenceIndex} of ${result.duplicateCount} in this batch`}
                  className="inline-flex items-center gap-1 rounded border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 tabular-nums"
                >
                  <CopyCheck className="h-2.5 w-2.5 text-amber-400" aria-hidden="true" />
                  Duplicate #{result.occurrenceIndex}/{result.duplicateCount}
                </span>
              )}
            </div>
            {showNormalized && (
              <span className="font-mono text-[11px] break-all text-cyan-300/80 tabular-nums">
                Normalized: {result.normalizedInput}
              </span>
            )}
            <span className="text-[11px] text-slate-400 tabular-nums">
              Line {result.lineNumber}
            </span>
          </div>
        </td>

        <td className="px-3 py-3 align-top text-xs font-medium whitespace-nowrap text-slate-200 lg:px-4">
          {formatTypeLabel(result.identifierType)}
        </td>

        <td className="px-3 py-3 align-top font-mono text-xs whitespace-nowrap text-slate-300 lg:px-4">
          {listingCell}
        </td>

        <td
          className="px-3 py-3 align-top text-xs whitespace-nowrap text-slate-300 lg:px-4"
          title={result.stateName ?? undefined}
        >
          <span className="font-mono">{stateCell}</span>
        </td>

        <td className="px-3 py-3 align-top font-mono text-xs whitespace-nowrap text-slate-300 tabular-nums lg:px-4">
          {yearCell}
        </td>

        <td
          className="px-3 py-3 align-top font-mono text-xs whitespace-nowrap text-slate-300 lg:px-4"
          title={result.companyClassificationLabel ?? undefined}
        >
          {classCell}
        </td>

        <td className="px-3 py-3 align-top text-xs whitespace-nowrap text-slate-300 tabular-nums lg:px-4">
          {diagnosticSummary}
        </td>

        <td className="px-3 py-3 text-right align-top whitespace-nowrap lg:px-4">
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={detailsRegionId}
            aria-label={
              isExpanded
                ? `Hide details for line ${result.lineNumber}`
                : `Show details for line ${result.lineNumber}`
            }
            onClick={() => onToggleExpand(result.lineNumber)}
            className="inline-flex min-w-[76px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
          >
            <span>{isExpanded ? 'Hide' : 'Details'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
          </button>
        </td>
      </tr>

      {isExpanded && (
        <tr id={detailsRegionId} className="border-b border-slate-800 bg-[#091224]">
          <td colSpan={9} className="border-l-2 border-l-cyan-400 px-4 py-4">
            <div className="animate-details-reveal">
              <ResultDetails result={result} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/**
 * Mobile stacked card representation for viewports narrower than md (<768px).
 */
export function ResultMobileCard({
  result,
  isExpanded,
  onToggleExpand,
}: ResultRowProps) {
  const showNormalized =
    result.normalizedInput.length > 0 && result.normalizedInput !== result.rawInput;
  const diagnosticSummary = formatDiagnosticSummary(result);
  const detailsRegionId = `result-details-mobile-${result.lineNumber}`;

  return (
    <article className="border-b border-slate-800/80 bg-transparent p-3.5 last:border-b-0 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={result.status} />
        <span className="text-xs font-medium text-slate-400 tabular-nums">
          Line {result.lineNumber} · {formatTypeLabel(result.identifierType)}
        </span>
      </div>

      <div className="mt-2.5">
        <div className="font-mono text-sm font-medium break-all text-white tabular-nums">
          {result.rawInput}
        </div>
        {showNormalized && (
          <div className="mt-0.5 font-mono text-xs break-all text-cyan-300/80 tabular-nums">
            Normalized: {result.normalizedInput}
          </div>
        )}
        {result.isDuplicate && (
          <div className="mt-1.5">
            <span
              title={`Duplicate occurrence ${result.occurrenceIndex} of ${result.duplicateCount} in this batch`}
              className="inline-flex items-center gap-1 rounded border border-amber-500/35 bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-300 tabular-nums"
            >
              <CopyCheck className="h-3 w-3 text-amber-400" aria-hidden="true" />
              Duplicate #{result.occurrenceIndex}/{result.duplicateCount}
            </span>
          </div>
        )}
      </div>

      {result.identifierType === 'CIN' && (
        <dl className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#070e1d] p-2.5 text-xs">
          <div>
            <dt className="text-[11px] text-slate-400">Listing</dt>
            <dd className="font-mono font-medium text-slate-200">
              {result.listingStatus ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">State / UT</dt>
            <dd className="font-mono font-medium text-slate-200">
              {result.stateCode ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Year</dt>
            <dd className="font-mono font-medium text-slate-200 tabular-nums">
              {result.incorporationYear !== null ? result.incorporationYear : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Class</dt>
            <dd className="font-mono font-medium text-slate-200">
              {result.companyClassification ?? '—'}
            </dd>
          </div>
        </dl>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-300 tabular-nums">{diagnosticSummary}</span>
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={detailsRegionId}
          aria-label={
            isExpanded
              ? `Hide details for line ${result.lineNumber}`
              : `View details for line ${result.lineNumber}`
          }
          onClick={() => onToggleExpand(result.lineNumber)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0d1930] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
        >
          <span>{isExpanded ? 'Hide details' : 'View details'}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div
          id={detailsRegionId}
          className="animate-details-reveal mt-3 rounded-lg border border-slate-800 bg-[#091224] p-3"
        >
          <ResultDetails result={result} />
        </div>
      )}
    </article>
  );
}
