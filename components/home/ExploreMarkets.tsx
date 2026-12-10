import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { SectionHead } from '@/components/ui/SectionHead';
import { markets } from '@/lib/data';

const offsets = ['lg:mt-0', 'lg:mt-24', 'lg:mt-8', 'lg:mt-32', 'lg:mt-14'];

export function ExploreMarkets() {
  return (
    <section aria-labelledby="markets-title" className="section pt-28 md:pt-40">
      <div className="wrap">
        <SectionHead id="markets-title" eyebrow="Explore East Africa" title="Five places, *each its own world*." intro="Start with a country, or with Zanzibar — Tanzania’s spice island, a world apart from the mainland parks." link={{ href: '/destinations', label: 'All destinations' }} />
      </div>
      <ul className="snap-row wrap mt-12 auto-cols-[78%] gap-4 scroll-px-[var(--gutter)] sm:auto-cols-[44%] md:mt-16 lg:grid lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-5 lg:gap-6 lg:overflow-visible">
        {markets.map((m, i) => (
          <li key={m.slug} data-reveal style={{ ['--i' as string]: i }} className={offsets[i]}>
            <Link href={m.href} className="group relative block">
              <div className="relative aspect-[3/4.2] overflow-hidden rounded-[4px] bg-sand-200">
                <Photo id={m.image} usePortrait sizes="(min-width:1024px) 19vw, (min-width:640px) 44vw, 78vw" className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.045]" />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-forest-950/70 to-transparent" />
                <span className="absolute left-4 top-4 text-[0.75rem] font-semibold tabular-nums tracking-[0.12em] text-ivory-50/90">0{i + 1}</span>
                <div className="absolute inset-x-0 bottom-0 p-5 text-ivory-50 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] group-hover:-translate-y-1">
                  <h3 className="display text-[2.25rem] leading-none">{m.name}</h3>
                  {m.parent && <p className="mt-1 text-[0.8125rem] text-ivory-50/85">Tanzania</p>}
                </div>
              </div>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-stone-600">{m.line}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Best for">
                {m.bestFor.map((b) => <li key={b} className="rounded-[2px] border border-forest-900/15 px-2 py-1 text-[0.75rem] text-forest-900">{b}</li>)}
              </ul>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
