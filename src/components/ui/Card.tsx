import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Dark midnight-navy elevated container surface.
 */
export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <section {...rest} className={`fs-card ${className}`.trim()}>
      {children}
    </section>
  );
}
