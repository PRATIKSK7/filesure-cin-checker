import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CopyCheck,
  FileText,
  Landmark,
  XCircle,
} from 'lucide-react';
import type { BatchValidationSummary } from '../../domain';
import type { StatusFilter, TypeFilter } from '../../utils/resultFilters';

interface SummaryCardsProps {
  readonly summary: BatchValidationSummary | null;
  readonly activeStatusFilter?: StatusFilter;
  readonly activeTypeFilter?: TypeFilter;
  readonly onSelectStatusFilter?: (status: StatusFilter) => void;
  readonly onSelectTypeFilter?: (type: TypeFilter) => void;
}

interface KpiItem {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly icon: typeof FileText;
  readonly cardStyle: string;
  readonly iconBg: string;
  readonly valueColor: string;
  readonly barColor: string;
  readonly ratio: number | null;
  readonly isSelected: boolean;
  readonly onClick?: () => void;
}

/**
 * Six real-data KPI cards with active filter selection states and keyboard accessibility.
 * Displays genuine zeros when no batch has been validated yet.
 */
export function SummaryCards({
  summary,
  activeStatusFilter = 'ALL',
  activeTypeFilter = 'ALL',
  onSelectStatusFilter,
  onSelectTypeFilter,
}: SummaryCardsProps) {
  const total = summary?.totalNonBlankLines ?? 0;
  const valid = summary?.validFormatCount ?? 0;
  const check = summary?.checkCount ?? 0;
  const invalid = summary?.invalidCount ?? 0;
  const cin = summary?.cinCount ?? 0;
  const llpin = summary?.llpinCount ?? 0;
  const duplicates = summary?.duplicateRowsCount ?? 0;

  const pct = (part: number): number =>
    total > 0 ? Math.round((part / total) * 100) : 0;

  const hasResults = summary !== null;

  const cards: readonly KpiItem[] = [
    {
      id: 'total',
      label: 'Total Identifiers',
      value: total,
      icon: FileText,
      cardStyle: 'border-cyan-500/25 bg-[#0c162b] hover:border-cyan-400/50',
      iconBg: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/30',
      valueColor: 'text-white',
      barColor: 'bg-cyan-400',
      ratio: total > 0 ? 100 : 0,
      isSelected: hasResults && activeStatusFilter === 'ALL' && activeTypeFilter === 'ALL',
      ...(onSelectStatusFilter ? { onClick: () => onSelectStatusFilter('ALL') } : {}),
    },
    {
      id: 'valid',
      label: 'Valid Format',
      value: valid,
      icon: CheckCircle2,
      cardStyle: 'border-emerald-500/25 bg-emerald-950/20 hover:border-emerald-400/50',
      iconBg: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30',
      valueColor: 'text-emerald-300',
      barColor: 'bg-emerald-400',
      ratio: pct(valid),
      isSelected: hasResults && activeStatusFilter === 'VALID_FORMAT',
      ...(onSelectStatusFilter
        ? {
            onClick: () =>
              onSelectStatusFilter(
                activeStatusFilter === 'VALID_FORMAT' ? 'ALL' : 'VALID_FORMAT',
              ),
          }
        : {}),
    },
    {
      id: 'check',
      label: 'Needs Review',
      value: check,
      icon: AlertTriangle,
      cardStyle: 'border-amber-500/25 bg-amber-950/20 hover:border-amber-400/50',
      iconBg: 'bg-amber-500/15 text-amber-300 border border-amber-400/30',
      valueColor: 'text-amber-300',
      barColor: 'bg-amber-400',
      ratio: pct(check),
      isSelected: hasResults && activeStatusFilter === 'CHECK',
      ...(onSelectStatusFilter
        ? {
            onClick: () =>
              onSelectStatusFilter(activeStatusFilter === 'CHECK' ? 'ALL' : 'CHECK'),
          }
        : {}),
    },
    {
      id: 'invalid',
      label: 'Invalid',
      value: invalid,
      icon: XCircle,
      cardStyle: 'border-rose-500/25 bg-rose-950/20 hover:border-rose-400/50',
      iconBg: 'bg-rose-500/15 text-rose-300 border border-rose-400/30',
      valueColor: 'text-rose-300',
      barColor: 'bg-rose-400',
      ratio: pct(invalid),
      isSelected: hasResults && activeStatusFilter === 'INVALID',
      ...(onSelectStatusFilter
        ? {
            onClick: () =>
              onSelectStatusFilter(
                activeStatusFilter === 'INVALID' ? 'ALL' : 'INVALID',
              ),
          }
        : {}),
    },
    {
      id: 'cin',
      label: 'CIN Identifiers',
      value: cin,
      icon: Building2,
      cardStyle: 'border-blue-500/25 bg-blue-950/20 hover:border-blue-400/50',
      iconBg: 'bg-blue-500/15 text-blue-300 border border-blue-400/30',
      valueColor: 'text-blue-200',
      barColor: 'bg-blue-400',
      ratio: pct(cin),
      isSelected: hasResults && activeTypeFilter === 'CIN',
      ...(onSelectTypeFilter
        ? {
            onClick: () =>
              onSelectTypeFilter(activeTypeFilter === 'CIN' ? 'ALL' : 'CIN'),
          }
        : {}),
    },
    {
      id: 'llpin',
      label: 'LLPIN Identifiers',
      value: llpin,
      icon: Landmark,
      cardStyle: 'border-violet-500/25 bg-violet-950/20 hover:border-violet-400/50',
      iconBg: 'bg-violet-500/15 text-violet-300 border border-violet-400/30',
      valueColor: 'text-violet-200',
      barColor: 'bg-violet-400',
      ratio: pct(llpin),
      isSelected: hasResults && activeTypeFilter === 'LLPIN',
      ...(onSelectTypeFilter
        ? {
            onClick: () =>
              onSelectTypeFilter(activeTypeFilter === 'LLPIN' ? 'ALL' : 'LLPIN'),
          }
        : {}),
    },
  ];

  return (
    <section aria-label="Validation summary" className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          const isInteractive = hasResults && card.onClick !== undefined;
          const Tag = isInteractive ? 'button' : 'div';

          return (
            <Tag
              key={card.id}
              {...(isInteractive
                ? {
                    type: 'button' as const,
                    onClick: card.onClick,
                    'aria-pressed': card.isSelected,
                    title: card.isSelected
                      ? `Showing ${card.label} (click to reset)`
                      : `Filter results by ${card.label}`,
                  }
                : {})}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${card.cardStyle} ${
                isInteractive
                  ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none'
                  : ''
              } ${
                card.isSelected && card.id !== 'total'
                  ? 'ring-2 ring-cyan-400/75 shadow-[0_0_20px_rgba(34,211,238,0.14)]'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-1.5">
                  {card.isSelected && card.id !== 'total' && (
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-cyan-200 uppercase">
                      Active
                    </span>
                  )}
                  {card.ratio !== null && total > 0 && (
                    <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                      {card.ratio}%
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <div
                  className={`text-2xl font-bold tracking-tight tabular-nums ${card.valueColor}`}
                >
                  {card.value.toLocaleString()}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-300">
                  {card.label}
                </div>
              </div>

              <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${card.barColor}`}
                  style={{ width: `${card.ratio ?? 0}%` }}
                />
              </div>
            </Tag>
          );
        })}
      </div>

      {summary !== null &&
        (duplicates > 0 || summary.unknownCount > 0 || summary.blankLinesSkipped > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#0a1326] px-4 py-2 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <CopyCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                Duplicate rows:{' '}
                <strong className="font-semibold text-amber-300">
                  {duplicates.toLocaleString()}
                </strong>
              </span>
              <span className="tabular-nums">
                Unknown:{' '}
                <strong className="font-semibold text-slate-200">
                  {summary.unknownCount.toLocaleString()}
                </strong>
              </span>
            </div>
            {summary.blankLinesSkipped > 0 && (
              <span className="tabular-nums">
                {summary.blankLinesSkipped} blank{' '}
                {summary.blankLinesSkipped === 1 ? 'line' : 'lines'} skipped
              </span>
            )}
          </div>
        )}
    </section>
  );
}
