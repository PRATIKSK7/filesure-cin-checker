import {
  BookOpen,
  Download,
  FileSpreadsheet,
  FileText,
  Zap,
} from 'lucide-react';
import { Card } from '../ui/Card';

interface QuickActionsCardProps {
  readonly canValidate: boolean;
  readonly hasResults: boolean;
  readonly hasFilteredResults: boolean;
  readonly onValidate: () => void;
  readonly onImportTxt: () => void;
  readonly onImportCsv: () => void;
  readonly onExportAll: () => void;
  readonly onExportFiltered: () => void;
  readonly onOpenGuide: () => void;
}

/**
 * Functional shortcut panel wiring directly to real validation, import, export, and guide actions.
 */
export function QuickActionsCard({
  canValidate,
  hasResults,
  hasFilteredResults,
  onValidate,
  onImportTxt,
  onImportCsv,
  onExportAll,
  onExportFiltered,
  onOpenGuide,
}: QuickActionsCardProps) {
  const actions = [
    {
      label: 'Validate identifiers',
      icon: Zap,
      disabled: !canValidate,
      onClick: onValidate,
      accent: 'text-cyan-300',
    },
    {
      label: 'Import TXT file',
      icon: FileText,
      disabled: false,
      onClick: onImportTxt,
      accent: 'text-blue-300',
    },
    {
      label: 'Import CSV file',
      icon: FileSpreadsheet,
      disabled: false,
      onClick: onImportCsv,
      accent: 'text-blue-300',
    },
    {
      label: 'Export all results (CSV)',
      icon: Download,
      disabled: !hasResults,
      onClick: onExportAll,
      accent: 'text-emerald-300',
    },
    {
      label: 'Export filtered results',
      icon: Download,
      disabled: !hasFilteredResults,
      onClick: onExportFiltered,
      accent: 'text-emerald-300',
    },
    {
      label: 'Open format guide',
      icon: BookOpen,
      disabled: false,
      onClick: onOpenGuide,
      accent: 'text-violet-300',
    },
  ] as const;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <Zap className="h-4 w-4 text-amber-400" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
      </div>

      <div className="mt-3 space-y-1.5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              disabled={action.disabled}
              onClick={action.onClick}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#081022] px-3 py-2 text-left text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/35 hover:bg-[#0e1b36] hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>{action.label}</span>
              <Icon className={`h-3.5 w-3.5 shrink-0 ${action.accent}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </Card>
  );
}
