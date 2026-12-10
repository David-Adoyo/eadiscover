import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { SectionHead } from '@/components/ui/SectionHead';
import { categories } from '@/lib/data';

/** Numbered, offset three-column mosaic; horizontal snap row on mobile. */
export function ExperienceMosaic() {
  const cols = [categories.filter((_, i) => i % 3 === 0), categories.filter((_, i) => i % 3 === 1), categories.filter((_, i) => i % 3 === 2)];
  const Tile = ({ c, n, tall }: { c: (typeof categories)[number]; n: number; tall?: boolean }) => (
    <Link href={`/experiences/${c.slug}`} className="group relative block overflow-hidden rounded-[4px] bg-sand-200">
      <div className={tall ? 'aspect-[4/5]' : 'aspect-[4/3.4]'}>
        <Photo id={c.image} sizes="(min-width:1024px) 31vw, 80vw" position={c.slug === 'celebrations' ? '70% 100%' : undefined} className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.045]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-forest-950/5 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-ivory-50 md:p-6">
        <div className="transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] group-hover:-translate-y-1">
          <span className="text-[0.75rem] font-semibold tabular-nums tracking-[0.14em] text-ivory-50/85">{String(n).padStart(2, '0')}</span>
          <h3 className="display mt-1 text-[2rem] leading-none md:text-[2.5rem]">{c.name}</h3>
          <p className="mt-2 text-[0.875rem] text-ivory-50/90">{c.line}</p>
        </div>
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory-50/40 transition-all duration-[var(--duration-base)] group-hover:border-ivory-50 group-hover:bg-ivory-50 group-hover:text-forest-900">
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
    </Link>
  );
  return (
    <section aria-labelledby="xp-title" className="section bg-sand-100">
      <div className="wrap">
        <SectionHead id="xp-title" eyebrow="Explore by experience" title="Start with *what moves you*." intro="Pick a feeling first — wild, high, slow, celebratory — and we’ll show you where it lives." link={{ href: '/experiences', label: 'All experiences' }} />
      </div>
      {/* Mobile / tablet */}
      <ul className="snap-row wrap mt-12 auto-cols-[80%] gap-4 scroll-px-[var(--gutter)] sm:auto-cols-[46%] lg:hidden">
        {categories.map((c, i) => <li key={c.slug}><Tile c={c} n={i + 1} tall /></li>)}
      </ul>
      {/* Desktop */}
      <div className="wrap mt-20 hidden grid-cols-3 gap-6 lg:grid">
        {cols.map((col, ci) => (
          <ul key={ci} className={`space-y-6 ${ci === 1 ? 'mt-28' : ci === 2 ? 'mt-10' : ''}`}>
            {col.map((c) => { const n = categories.indexOf(c) + 1; return <li key={c.slug} data-reveal style={{ ['--i' as string]: ci }}><Tile c={c} n={n} tall={(n + ci) % 2 === 0} /></li>; })}
          </ul>
        ))}
      </div>
    </section>
  );
}
