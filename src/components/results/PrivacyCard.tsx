import { Lock, ShieldCheck } from 'lucide-react';
import { FileSureLogo } from '../brand/FileSureLogo';

/**
 * Browser-local privacy and compliance boundary card.
 */
export function PrivacyCard() {
  return (
    <section
      aria-labelledby="privacy-card-heading"
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-[#0e2044] via-[#0a1630] to-[#0c1a3a] p-5 shadow-[0_8px_30px_rgba(6,182,212,0.12)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-8 h-36 w-36 rounded-full bg-cyan-400/10 blur-2xl"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15">
            <FileSureLogo size={28} />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Zero network calls
          </span>
        </div>

        <h2
          id="privacy-card-heading"
          className="mt-4 text-base font-semibold tracking-tight text-white"
        >
          Your data stays on your device.
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          100% browser-based parsing, validation, file import, and CSV export. No identifiers are
          uploaded, logged, or stored in <code className="font-mono text-cyan-200">localStorage</code>.
        </p>
      </div>

      <div className="relative mt-4 flex items-start gap-2 rounded-xl border border-slate-700/70 bg-[#070e1d]/80 p-3 text-[11px] leading-relaxed text-slate-400">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
        <span>
          Format &amp; reference-table check only. Does not verify active MCA company or LLP
          registration.
        </span>
      </div>
    </section>
  );
}
