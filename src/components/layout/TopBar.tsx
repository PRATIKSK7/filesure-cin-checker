import { Lock, Menu, ShieldCheck } from 'lucide-react';
import { FileSureLogo } from '../brand/FileSureLogo';
import { NAV_ITEMS, type NavSectionId } from './Sidebar';

interface TopBarProps {
  readonly activeSection: NavSectionId;
  readonly onOpenMobileMenu: () => void;
}

/**
 * Top application bar with current section breadcrumb and browser-local privacy indicator.
 */
export function TopBar({ activeSection, onOpenMobileMenu }: TopBarProps) {
  const currentTitle =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Overview';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070d1b]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-[#0f1a33] p-1.5 text-slate-200 hover:border-cyan-400/50 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 lg:hidden">
            <FileSureLogo size={24} />
            <span className="text-sm font-bold text-white">FileSure</span>
            <span className="text-slate-600">/</span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="hidden font-medium text-slate-400 sm:inline">
              FileSure
            </span>
            <span className="hidden text-slate-600 sm:inline">/</span>
            <span className="font-semibold text-slate-100">{currentTitle}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
            <span className="hidden sm:inline">LOCAL PROCESSING ·</span>
            <span>Your identifiers stay in your browser</span>
          </span>

          <span className="hidden items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 md:inline-flex">
            <Lock className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            Format validation only
          </span>

          <span
            title="Offline structural & reference-table inspection only. Does not confirm MCA registration."
            aria-label="Offline format validation scope"
            className="hidden h-7 w-7 items-center justify-center rounded-full border border-slate-700/80 bg-[#0e1930] text-cyan-300 sm:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </header>
  );
}
