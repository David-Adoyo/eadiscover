import Link from 'next/link';
import { Emph } from './WordReveal';

export function SectionHead({ eyebrow, title, intro, link, id, tone = 'light', className = '' }: { eyebrow: string; title: string; intro?: string; link?: { href: string; label: string }; id?: string; tone?: 'light' | 'dark'; className?: string }) {
  const dark = tone === 'dark';
  return (
    <div className={`grid gap-6 md:grid-cols-12 md:items-end ${className}`}>
      <div className="md:col-span-8">
        <p data-reveal className={`eyebrow flex items-center gap-3 ${dark ? 'text-ochre-500' : 'text-ochre-700'}`}><span className={`h-px w-8 ${dark ? 'bg-ochre-500' : 'bg-ochre-700'}`} aria-hidden />{eyebrow}</p>
        <h2 id={id} data-reveal style={{ ['--i' as string]: 1 }} className={`display mt-5 text-display-lg ${dark ? 'text-ivory-50' : 'text-forest-900'}`}><Emph text={title} /></h2>
      </div>
      {(intro || link) && (
        <div data-reveal style={{ ['--i' as string]: 2 }} className="md:col-span-4 md:pb-2">
          {intro && <p className={`text-lead ${dark ? 'text-ivory-50/80' : 'text-stone-600'}`}>{intro}</p>}
          {link && (
            <Link href={link.href} className={`group/btn mt-4 inline-flex min-h-11 items-center gap-2 font-medium ${dark ? 'text-ivory-50' : 'text-forest-900'}`}>
              <span className="link-underline">{link.label}</span>
              <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
