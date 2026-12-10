import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { WordReveal } from '@/components/ui/WordReveal';
import { guides } from '@/lib/guides';
import { markets } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Destinations in East Africa',
  description: 'Kenya, Tanzania, Zanzibar, Uganda and Rwanda: country guides and 26 destinations, from the Maasai Mara and the Serengeti to Bwindi, Stone Town and Lake Kivu.',
  alternates: { canonical: '/destinations' },
};

const Arrow = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-3.5 w-3.5"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function DestinationsPage() {
  return (
    <>
      <section aria-labelledby="dest-title" className="pt-[var(--header-h)]">
        <div className="wrap pb-10 pt-[clamp(1.5rem,5svh,3.5rem)] text-center">
          <p className="text-[0.9375rem] font-medium text-ochre-700">Destinations</p>
          <WordReveal id="dest-title" text="Four countries, *one island world*" className="display mx-auto mt-3 max-w-[16ch] text-display-xl text-forest-900" />
          <p className="mx-auto mt-5 max-w-[48ch] text-lead text-stone-600">Start with a country for the seasons and the rules, or go straight to a place.</p>
        </div>
        <ul className="grid gap-3 px-3 md:grid-cols-6 md:px-[var(--gutter)]">
          {guides.map((g, i) => {
            const m = markets.find((x) => x.slug === g.slug)!;
            return (
              <li key={g.slug} className={i < 2 ? 'md:col-span-3' : 'md:col-span-2'}>
                <Link href={`/destinations/${g.slug}`} className="panel on-dark group relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-forest-900 text-ivory-50 sm:aspect-[4/3] md:aspect-auto md:h-[min(62svh,36rem)]">
                  <div className="absolute inset-0 -z-10"><Photo id={g.hero.image} position={g.hero.position} sizes={i < 2 ? '(min-width:768px) 50vw, 100vw' : '(min-width:768px) 33vw, 100vw'} className="transition-transform duration-[1400ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.04]" /></div>
                  <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,30,27,0.85),rgba(15,30,27,0.15)_55%,transparent)]" />
                  <div className="p-6 md:p-8">
                    <p className="text-[0.8125rem] font-medium text-ivory-50/85">{m.kind === 'country' ? 'Country guide' : 'Featured region · Tanzania'} · {g.places.filter((p) => !p.href).length} places</p>
                    <h2 className="display mt-2 text-[clamp(2.25rem,1rem+2.6vw,4rem)] leading-[0.95]">{m.label}</h2>
                    <p className="mt-3 max-w-[40ch] text-ivory-50/90">{m.line}</p>
                    <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-[0.875rem] font-semibold text-forest-900">Open the guide<Arrow /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="dest-all" className="section">
        <div className="wrap">
          <h2 id="dest-all" className="display text-display-md text-forest-900">Every place, <em className="text-ochre-700">by country</em></h2>
          <div className="mt-10 space-y-14">
            {guides.map((g) => (
              <div key={g.slug}>
                <div className="flex items-end justify-between gap-4 border-t border-forest-900/15 pt-5">
                  <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{markets.find((x) => x.slug === g.slug)!.label}</h3>
                  <Link href={`/destinations/${g.slug}`} className="link-underline inline-flex items-center gap-2 text-[0.9375rem] font-medium text-forest-900">Country guide<Arrow /></Link>
                </div>
                <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-5">
                  {g.places.filter((p) => !p.href).map((p) => (
                    <li key={p.slug} className="group">
                      <Link href={`/destinations/${g.slug}/${p.slug}`} className="block">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                          <Photo id={p.image} position={p.position} sizes="(min-width:1024px) 20vw, (min-width:768px) 33vw, 50vw" className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.05]" />
                        </div>
                        <p className="mt-3 text-[1.0625rem] font-semibold leading-tight tracking-[-0.015em] text-forest-900">{p.name}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
