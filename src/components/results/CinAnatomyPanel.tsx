import { ArrowRight, Info } from 'lucide-react';
import { Card } from '../ui/Card';

interface CinAnatomyPanelProps {
  readonly onOpenGuide: () => void;
}

const SEGMENTS = [
  {
    token: 'L',
    label: 'Listing',
    detail: 'L / U',
    classes: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
  },
  {
    token: '62011',
    label: 'Industry',
    detail: '5-digit NIC',
    classes: 'border-blue-400/35 bg-blue-500/10 text-blue-200',
  },
  {
    token: 'MH',
    label: 'State',
    detail: '2-letter ROC',
    classes: 'border-indigo-400/35 bg-indigo-500/10 text-indigo-200',
  },
  {
    token: '2019',
    label: 'Year',
    detail: '4-digit Inc.',
    classes: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  },
  {
    token: 'PLC',
    label: 'Class',
    detail: '3-letter type',
    classes: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
  },
  {
    token: '000001',
    label: 'Serial',
    detail: '6-digit ROC',
    classes: 'border-violet-400/35 bg-violet-500/10 text-violet-200',
  },
] as const;

/**
 * Dark-themed CIN Anatomy & LLPIN Format Intelligence panel.
 */
export function CinAnatomyPanel({ onOpenGuide }: CinAnatomyPanelProps) {
  return (
    <Card className="flex h-full flex-col justify-between p-4 sm:p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">CIN Anatomy</h2>
            <Info className="h-3.5 w-3.5 text-cyan-400/80" aria-hidden="true" />
          </div>
          <span className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            Synthetic example
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
          A 21-character CIN encodes six fixed-width corporate segments:
        </p>

        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {SEGMENTS.map((seg) => (
            <div
              key={seg.label}
              className={`rounded-lg border px-2 py-2 text-center ${seg.classes}`}
            >
              <div className="font-mono text-xs font-bold tracking-tight tabular-nums">
                {seg.token}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold">{seg.label}</div>
              <div className="text-[9px] opacity-75">{seg.detail}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-[#070e1d] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-200">LLPIN Format</span>
            <code className="rounded border border-violet-400/30 bg-violet-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-violet-200">
              AAA-1234
            </code>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
            3-letter prefix + 4-digit sequence. LLPINs are sequential keys and never encode state,
            year, NIC code, or listing status.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenGuide}
        className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:underline focus-visible:outline-none"
      >
        <span>Learn More in CIN &amp; LLPIN Guide</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </Card>
  );
}
