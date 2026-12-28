import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { ValidationStatus } from '../../domain';

interface StatusBadgeProps {
  readonly status: ValidationStatus;
}

const STATUS_CONFIG: Record<
  ValidationStatus,
  {
    readonly label: string;
    readonly classes: string;
    readonly icon: typeof CheckCircle2;
  }
> = {
  VALID_FORMAT: {
    label: 'Valid format',
    classes: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    icon: CheckCircle2,
  },
  CHECK: {
    label: 'Needs review',
    classes: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    icon: AlertTriangle,
  },
  INVALID: {
    label: 'Invalid',
    classes: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
    icon: XCircle,
  },
};

/**
 * Dark-theme semantic status badge combining icon, text label, and restrained glow tint.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}
