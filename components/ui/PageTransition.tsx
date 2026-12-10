'use client';
import { ViewTransition } from 'react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Pages flow into each other instead of cutting: the old page fades back, the new one rises in.
 * Only a change of page animates (keyed by path); form submissions and filters on the same page don't.
 * Browsers without the View Transitions API, and people who prefer reduced motion, get an instant change.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <ViewTransition key={path} enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
