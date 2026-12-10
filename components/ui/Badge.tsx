import type { ReactNode } from 'react';

export function Badge({ children, tone = 'sand', className = '' }: { children: ReactNode; tone?: 'sand' | 'forest' | 'outline' | 'glass'; className?: string }) {
  const tones = {
    sand: 'bg-sand-200 text-forest-900',
    forest: 'bg-forest-900 text-ivory-50',
    outline: 'border border-forest-900/20 text-stone-600',
    glass: 'bg-ivory-50/90 text-forest-900 backdrop-blur-sm',
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-[2px] px-2 py-1 text-[0.6875rem] font-semibold uppercase leading-none tracking-[0.1em] ${tones[tone]} ${className}`}>{children}</span>;
}

/** Shown on every piece of demo content. */
export const SampleBadge = ({ className = '' }: { className?: string }) => <Badge tone="glass" className={className}>Sample listing</Badge>;

/** Verification shown precisely. Only "pending" exists until partners are onboarded. */
export function Verification({ state }: { state: 'pending' | 'id-verified' | 'licence-checked'; date?: string }) {
  const label = state === 'pending' ? 'Pending verification' : state === 'id-verified' ? 'ID verified' : 'Licence checked';
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.8125rem] text-stone-600">
      <span className={`h-1.5 w-1.5 rounded-full ${state === 'pending' ? 'border border-stone-600' : 'bg-success'}`} aria-hidden />
      {label}
    </span>
  );
}
