import { AlertTriangle, Info, XCircle } from 'lucide-react';
import type { DiagnosticSeverity, ValidationDiagnostic } from '../../domain';

interface DiagnosticListProps {
  readonly diagnostics: readonly ValidationDiagnostic[];
}

const SEVERITY_STYLE: Record<
  DiagnosticSeverity,
  {
    readonly label: string;
    readonly container: string;
    readonly badge: string;
    readonly icon: typeof Info;
  }
> = {
  ERROR: {
    label: 'Error',
    container: 'border-rose-500/30 bg-rose-950/30',
    badge: 'bg-rose-500/20 text-rose-300',
    icon: XCircle,
  },
  WARNING: {
    label: 'Warning',
    container: 'border-amber-500/30 bg-amber-950/30',
    badge: 'bg-amber-500/20 text-amber-300',
    icon: AlertTriangle,
  },
  INFO: {
    label: 'Info',
    container: 'border-cyan-500/25 bg-cyan-950/25',
    badge: 'bg-cyan-500/15 text-cyan-300',
    icon: Info,
  },
};

/**
 * Dark-theme diagnostic message list with wrapping support for narrow screens.
 */
export function DiagnosticList({ diagnostics }: DiagnosticListProps) {
  if (diagnostics.length === 0) {
    return (
      <p className="rounded-lg border border-slate-800 bg-[#070e1d] px-3 py-2.5 text-xs text-slate-400">
        No structural errors, warnings, or normalization notes were recorded for this identifier.
      </p>
    );
  }

  return (
    <ul className="space-y-2" aria-label="Validation diagnostics">
      {diagnostics.map((diagnostic, index) => {
        const style = SEVERITY_STYLE[diagnostic.severity];
        const Icon = style.icon;

        return (
          <li
            key={`${diagnostic.code}-${index}`}
            className={`rounded-lg border px-3 py-2.5 text-xs ${style.container}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${style.badge}`}
              >
                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                {style.label}
              </span>
              <code className="font-mono text-[11px] break-all text-slate-300">
                {diagnostic.code}
              </code>
            </div>
            <p className="mt-1.5 leading-relaxed break-words text-slate-200">
              {diagnostic.message}
            </p>
            {diagnostic.hint && (
              <p className="mt-1 text-[11px] break-words text-slate-400">
                Hint: {diagnostic.hint}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
