import { Info, Lock, ShieldCheck } from 'lucide-react';

/**
 * Full-width deep-navy enterprise navigation header matching the FileSure reference.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#192844] bg-[#0a1628] text-white shadow-sm">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/40">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            <span className="text-lg font-bold tracking-tight text-white">
              FileSure
            </span>
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-slate-600 sm:inline-block"
            />
            <span className="text-xs font-medium text-blue-100/80 sm:text-sm">
              CIN &amp; LLPIN Checker
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#13223d] px-2.5 py-1 text-[11px] font-medium text-slate-200">
            <Lock className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            Browser-local processing
          </span>
          <span className="inline-flex items-center rounded-md border border-blue-400/35 bg-blue-500/15 px-2.5 py-1 text-[11px] font-medium text-blue-200">
            Format validation only
          </span>
          <span
            tabIndex={0}
            role="img"
            aria-label="Offline structural and reference-table validation only. Does not verify MCA company existence."
            title="Offline structural and reference-table validation only. Does not verify MCA company existence."
            className="inline-flex h-7 w-7 cursor-help items-center justify-center rounded-md border border-slate-700/80 bg-[#13223d] text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:outline-none"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </header>
  );
}
