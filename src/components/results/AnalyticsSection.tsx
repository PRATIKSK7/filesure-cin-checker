import { BarChart3, PieChart } from 'lucide-react';
import type { BatchValidationSummary } from '../../domain';
import { Card } from '../ui/Card';

interface AnalyticsSectionProps {
  readonly summary: BatchValidationSummary | null;
}

interface DonutSlice {
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly dotClass: string;
}

function DonutChart({
  slices,
  total,
  centerPrimary,
  centerSecondary,
  ariaLabel,
}: {
  readonly slices: readonly DonutSlice[];
  readonly total: number;
  readonly centerPrimary: string;
  readonly centerSecondary: string;
  readonly ariaLabel: string;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 108 108"
        className="h-32 w-32 -rotate-90"
        role="img"
        aria-label={ariaLabel}
      >
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke="rgba(51, 65, 85, 0.45)"
          strokeWidth="12"
        />
        {total > 0 &&
          slices.map((slice) => {
            if (slice.value <= 0) return null;
            const dashLength = (slice.value / total) * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += dashLength;

            return (
              <circle
                key={slice.label}
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="12"
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-bold text-white tabular-nums">
          {centerPrimary}
        </span>
        <span className="max-w-[74px] truncate text-[10px] font-medium text-slate-400">
          {centerSecondary}
        </span>
      </div>
    </div>
  );
}

/**
 * Real-data SVG donut analytics for validation status distribution and CIN/LLPIN distribution.
 */
export function AnalyticsSection({ summary }: AnalyticsSectionProps) {
  const total = summary?.totalNonBlankLines ?? 0;
  const valid = summary?.validFormatCount ?? 0;
  const check = summary?.checkCount ?? 0;
  const invalid = summary?.invalidCount ?? 0;

  const cin = summary?.cinCount ?? 0;
  const llpin = summary?.llpinCount ?? 0;
  const unknown = summary?.unknownCount ?? 0;

  const pct = (n: number): string =>
    total > 0 ? `${Math.round((n / total) * 100)}%` : '0%';

  const statusSlices: readonly DonutSlice[] = [
    { label: 'Valid format', value: valid, color: '#34d399', dotClass: 'bg-emerald-400' },
    { label: 'Needs review', value: check, color: '#fbbf24', dotClass: 'bg-amber-400' },
    { label: 'Invalid', value: invalid, color: '#fb7185', dotClass: 'bg-rose-400' },
  ];

  const typeSlices: readonly DonutSlice[] = [
    { label: 'CIN', value: cin, color: '#38bdf8', dotClass: 'bg-sky-400' },
    { label: 'LLPIN', value: llpin, color: '#a78bfa', dotClass: 'bg-violet-400' },
    { label: 'Unknown', value: unknown, color: '#64748b', dotClass: 'bg-slate-400' },
  ];

  let dominantStatusLabel = 'Awaiting';
  let dominantStatusPct = '—';
  if (total > 0) {
    if (valid >= check && valid >= invalid) {
      dominantStatusLabel = 'Valid';
      dominantStatusPct = pct(valid);
    } else if (check >= invalid) {
      dominantStatusLabel = 'Review';
      dominantStatusPct = pct(check);
    } else {
      dominantStatusLabel = 'Invalid';
      dominantStatusPct = pct(invalid);
    }
  }

  let dominantTypeLabel = 'Awaiting';
  let dominantTypePct = '—';
  if (total > 0) {
    if (cin >= llpin && cin >= unknown) {
      dominantTypeLabel = 'CIN';
      dominantTypePct = pct(cin);
    } else if (llpin >= unknown) {
      dominantTypeLabel = 'LLPIN';
      dominantTypePct = pct(llpin);
    } else {
      dominantTypeLabel = 'Unknown';
      dominantTypePct = pct(unknown);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Validation Status Distribution */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-violet-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">Validation Analytics</h2>
          </div>
          <span className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            Current batch
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
          <DonutChart
            slices={statusSlices}
            total={total}
            centerPrimary={dominantStatusPct}
            centerSecondary={dominantStatusLabel}
            ariaLabel={`Validation status distribution: ${valid} valid format, ${check} needs review, ${invalid} invalid`}
          />

          <ul className="w-full flex-1 space-y-2.5 text-xs">
            {statusSlices.map((slice) => (
              <li
                key={slice.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span className={`h-2.5 w-2.5 rounded-sm ${slice.dotClass}`} />
                  {slice.label}
                </span>
                <span className="font-semibold text-white tabular-nums">
                  {slice.value.toLocaleString()}{' '}
                  <span className="font-normal text-slate-400">({pct(slice.value)})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Identifier Type Distribution */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">Identifier Distribution</h2>
          </div>
          <span className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            CIN vs LLPIN
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
          <DonutChart
            slices={typeSlices}
            total={total}
            centerPrimary={dominantTypePct}
            centerSecondary={dominantTypeLabel}
            ariaLabel={`Identifier distribution: ${cin} CIN, ${llpin} LLPIN, ${unknown} unknown`}
          />

          <ul className="w-full flex-1 space-y-2.5 text-xs">
            {typeSlices.map((slice) => (
              <li
                key={slice.label}
                className="flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-slate-300">
                  <span className={`h-2.5 w-2.5 rounded-sm ${slice.dotClass}`} />
                  {slice.label}
                </span>
                <span className="font-semibold text-white tabular-nums">
                  {slice.value.toLocaleString()}{' '}
                  <span className="font-normal text-slate-400">({pct(slice.value)})</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
