import { ArrowRight, BookOpen, Zap } from 'lucide-react';
import { FileSureLogo, FileSureWatermark } from '../brand/FileSureLogo';

interface HeroSectionProps {
  readonly onStartValidating: () => void;
  readonly onExploreGuide: () => void;
}

/**
 * Compact, atmospheric dark hero section with FileSure shield identity, watermark, and primary CTAs.
 */
export function HeroSection({
  onStartValidating,
  onExploreGuide,
}: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="fs-hero-surface relative overflow-hidden px-5 py-6 sm:px-7 sm:py-7"
    >
      <div
        aria-hidden="true"
        className="fs-grid-bg pointer-events-none absolute inset-0 opacity-60"
      />

      <FileSureWatermark className="pointer-events-none absolute -top-2 right-6 hidden text-7xl sm:block lg:text-8xl" />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-cyan-300 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Corporate Identity Intelligence
          </div>

          <h1
            id="hero-heading"
            className="text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl lg:text-[34px] lg:leading-[1.15]"
          >
            Corporate identity validation, made{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
              clearer.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300">
            Inspect Indian CIN and LLPIN identifiers with structured validation, transparent
            diagnostics, and browser-local processing.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartValidating}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all hover:from-cyan-400 hover:to-blue-500 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:outline-none sm:text-sm"
            >
              <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
              Start Validating
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExploreGuide}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#0d1930]/80 px-4 py-2.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:bg-[#132240] hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none sm:text-sm"
            >
              <BookOpen className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              Explore CIN &amp; LLPIN Guide
            </button>
          </div>
        </div>

        {/* Right Verification Shield Visual */}
        <div className="hidden shrink-0 items-center justify-center lg:flex">
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-cyan-400/25 bg-gradient-to-b from-cyan-500/12 to-blue-600/5 shadow-[0_0_50px_rgba(34,211,238,0.18)]">
            <div className="absolute inset-3 rounded-full border border-cyan-400/15" />
            <FileSureLogo size={76} glow />
          </div>
        </div>
      </div>
    </section>
  );
}
