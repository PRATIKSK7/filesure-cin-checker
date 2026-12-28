import { useEffect } from 'react';
import {
  BarChart3,
  BookOpen,
  FileUp,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  SearchCheck,
  ShieldCheck,
  Table2,
  X,
} from 'lucide-react';
import { FileSureLogo } from '../brand/FileSureLogo';

export type NavSectionId =
  | 'overview'
  | 'validate'
  | 'results'
  | 'analytics'
  | 'import-export'
  | 'guide'
  | 'privacy';

interface NavItem {
  readonly id: NavSectionId;
  readonly label: string;
  readonly icon: typeof Home;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'validate', label: 'Validate Identifiers', icon: SearchCheck },
  { id: 'results', label: 'Results Explorer', icon: Table2 },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'import-export', label: 'Import & Export', icon: FileUp },
  { id: 'guide', label: 'CIN & LLPIN Guide', icon: BookOpen },
  { id: 'privacy', label: 'Privacy & About', icon: ShieldCheck },
];

interface SidebarProps {
  readonly activeSection: NavSectionId;
  readonly collapsed: boolean;
  readonly mobileOpen: boolean;
  readonly onSelectSection: (section: NavSectionId) => void;
  readonly onToggleCollapse: () => void;
  readonly onCloseMobile: () => void;
}

/**
 * Midnight-navy dashboard sidebar with FileSure branding, collapsible desktop rail,
 * and responsive mobile drawer.
 */
export function Sidebar({
  activeSection,
  collapsed,
  mobileOpen,
  onSelectSection,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen, onCloseMobile]);
  const renderNavList = (isMobile: boolean) => (
    <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-2.5 py-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectSection(item.id);
              if (isMobile) onCloseMobile();
            }}
            title={!isMobile && collapsed ? item.label : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={`group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none ${
              isActive
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/25 text-white shadow-xs ring-1 ring-cyan-400/35'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
            } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`}
          >
            {isActive && (isMobile || !collapsed) && (
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"
              />
            )}
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'
              }`}
              aria-hidden="true"
            />
            {(isMobile || !collapsed) && (
              <span className="truncate">{item.label}</span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-slate-800/80 bg-[#080f1e] transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div
          className={`flex items-center border-b border-slate-800/80 px-4 py-4 ${
            collapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <FileSureLogo size={32} className="shrink-0" />
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight text-white">
                  FileSure
                </div>
                <div className="truncate text-[10px] font-medium text-cyan-300/80">
                  Corporate Identity Intelligence
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none lg:inline-flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderNavList(false)}

        {!collapsed && (
          <div className="p-3">
            <div className="rounded-xl border border-cyan-500/20 bg-gradient-to-b from-cyan-500/10 to-blue-600/5 p-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                <span className="text-[11px] font-semibold text-slate-200">
                  Trusted. Secure. Browser-Local.
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Zero external requests. Identifiers never leave your device.
              </p>
            </div>
            <div className="mt-2.5 px-1 text-[10px] font-medium text-slate-500">
              FileSure · CIN &amp; LLPIN Engine
            </div>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              onCloseMobile();
            }
          }}
        >
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-[264px] max-w-[85vw] flex-col border-r border-slate-800 bg-[#080f1e] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <FileSureLogo size={30} />
                <div>
                  <div className="text-sm font-bold text-white">FileSure</div>
                  <div className="text-[10px] font-medium text-cyan-300/80">
                    Corporate Identity Intelligence
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {renderNavList(true)}

            <div className="border-t border-slate-800 p-3">
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-[11px] text-slate-300">
                Trusted. Secure. Browser-Local.
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
