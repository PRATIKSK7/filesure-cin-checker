import { useId } from 'react';

interface FileSureLogoProps {
  readonly size?: number;
  readonly glow?: boolean;
  readonly className?: string;
}

/**
 * Custom FileSure SVG shield + verification checkmark emblem with crisp inner highlight.
 */
export function FileSureLogo({
  size = 34,
  glow = false,
  className = '',
}: FileSureLogoProps) {
  const gradientId = useId();
  const innerGradientId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${glow ? 'drop-shadow-[0_0_14px_rgba(34,211,238,0.32)]' : ''} ${className}`.trim()}
    >
      <defs>
        <linearGradient id={gradientId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={innerGradientId} x1="20" y1="5" x2="20" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L7.5 8.8v9.4c0 7.9 5.4 14.9 12.5 16.8 7.1-1.9 12.5-8.9 12.5-16.8V8.8L20 3.5z"
        fill={`url(#${innerGradientId})`}
        stroke={`url(#${gradientId})`}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M20 6.8L10.5 10.9v7.2c0 6.2 4.1 11.8 9.5 13.4 5.4-1.6 9.5-7.2 9.5-13.4v-7.2L20 6.8z"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 20.2l3.8 3.8 8-8.2"
        stroke="#22d3ee"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Subtle gradient-masked FileSure watermark for dark atmospheric surfaces.
 */
export function FileSureWatermark({ className = '' }: { readonly className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none bg-gradient-to-b from-cyan-300/[0.09] to-transparent bg-clip-text font-bold tracking-[-0.04em] text-transparent ${className}`}
    >
      FileSure
    </div>
  );
}
