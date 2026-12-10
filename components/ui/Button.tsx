import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'sand' | 'light' | 'outline-light' | 'ochre' | 'text';
export const btnBase =
  'press group/btn relative inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-btn)] px-5 text-[0.9375rem] font-medium tracking-[-0.005em] transition-[background-color,color,border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-premium)] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45';
export const variants: Record<Variant, string> = {
  sand: 'bg-sand-200 text-forest-900 hover:bg-sand-300',
  primary: 'bg-forest-900 text-ivory-50 hover:bg-forest-800',
  secondary: 'bg-forest-900/[0.06] text-forest-900 hover:bg-forest-900/[0.1]',
  light: 'bg-ivory-50 text-forest-900 hover:bg-white',
  'outline-light': 'glass text-ivory-50 hover:bg-forest-950/55',
  ochre: 'bg-ochre-500 text-forest-950 hover:bg-ochre-400',
  text: 'min-h-11 px-0 text-forest-900 underline-offset-4',
};

export const Arrow = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className={`h-4 w-4 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] group-hover/btn:translate-x-1 ${className}`}>
    <path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function ButtonLink({ href, variant = 'primary', arrow, children, className = '', ...rest }: { href: string; variant?: Variant; arrow?: boolean; children: ReactNode; className?: string } & Omit<ComponentProps<typeof Link>, 'href'>) {
  return (
    <Link href={href} className={`${btnBase} ${variants[variant]} ${className}`} {...rest}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

export function Button({ variant = 'primary', arrow, loading, children, className = '', ...rest }: { variant?: Variant; arrow?: boolean; loading?: boolean } & ComponentProps<'button'>) {
  return (
    <button className={`${btnBase} ${variants[variant]} ${className}`} aria-busy={loading || undefined} disabled={loading || rest.disabled} {...rest}>
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />}
      {children}
      {arrow && !loading && <Arrow />}
    </button>
  );
}
