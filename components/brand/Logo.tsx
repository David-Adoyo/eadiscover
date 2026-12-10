import type { SVGProps } from 'react';

/**
 * Three original identity directions (masterplan 3 › Logo system).
 * A — Horizon (recommended, in use): a sun meeting the horizon, its lower half drawn as
 *     the lines of the plains. It is the Living Hero in one mark: every time of day starts here.
 * B — Waypoint: three strokes of a path forming an abstract "E", ending at a point of arrival.
 * C — Meridian: two arcs crossing into a lens — the act of looking closely.
 * None uses a continent outline, animal or borrowed mark.
 */
export type LogoDirection = 'horizon' | 'waypoint' | 'meridian';

export function Symbol({ direction = 'horizon', title, ...p }: SVGProps<SVGSVGElement> & { direction?: LogoDirection; title?: string }) {
  const a11y = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
  if (direction === 'waypoint')
    return (
      <svg viewBox="0 0 48 48" fill="none" {...a11y} {...p}>
        <path d="M10 12h24M10 24h17M10 36h24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M10 12v24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="38" cy="24" r="4" fill="var(--logo-accent, #C18B51)" />
      </svg>
    );
  if (direction === 'meridian')
    return (
      <svg viewBox="0 0 48 48" fill="none" {...a11y} {...p}>
        <path d="M6 24c6-11 30-11 36 0-6 11-30 11-36 0Z" stroke="currentColor" strokeWidth="2.5" />
        <path d="M24 6c-8 7-8 29 0 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3.5" fill="var(--logo-accent, #C18B51)" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" fill="none" {...a11y} {...p}>
      <path d="M8 26a16 16 0 0 1 32 0Z" fill="var(--logo-accent, #C18B51)" />
      <path d="M4 26h40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M10 32.5h28M15 38.5h18M20.5 44h7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ direction = 'horizon', stacked = false, className = '' }: { direction?: LogoDirection; stacked?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center ${stacked ? 'flex-col gap-2 text-center' : 'gap-2.5'} ${className}`}>
      <Symbol direction={direction} className={stacked ? 'h-12 w-12' : 'h-8 w-8 shrink-0'} />
      <span className="whitespace-nowrap font-display font-semibold leading-none tracking-[-0.04em]" style={{ fontSize: stacked ? '1.75rem' : '1.5rem' }}>
        East Africa <em className="font-serif text-[1.1em] font-medium italic tracking-[-0.01em]">Discover</em>
      </span>
    </span>
  );
}
