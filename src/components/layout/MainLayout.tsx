import { type ReactNode, useState } from 'react';
import { Info } from 'lucide-react';
import { type NavSectionId, Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface MainLayoutProps {
  readonly activeSection: NavSectionId;
  readonly onSelectSection: (section: NavSectionId) => void;
  readonly children: ReactNode;
}

/**
 * Desktop-first dark corporate intelligence dashboard shell with collapsible sidebar and responsive drawer.
 */
export function MainLayout({
  activeSection,
  onSelectSection,
  children,
}: MainLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  return (
    <div className="flex min-h-screen bg-[#060b16] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-cyan-500 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-slate-950 focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      <Sidebar
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onSelectSection={onSelectSection}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-5 focus:outline-none sm:px-6 sm:py-6"
        >
          {children}
        </main>

        <footer className="border-t border-slate-800/80 bg-[#070d1b]">
          <div className="mx-auto flex max-w-[1360px] items-start gap-2.5 px-4 py-3.5 text-xs leading-relaxed text-slate-400 sm:px-6">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400/70" aria-hidden="true" />
            <p>
              This tool checks identifier structure and reference-table consistency only. It does
              not confirm whether a company or LLP exists, is active, is legally compliant, or is
              currently listed. For official verification, consult MCA services.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
