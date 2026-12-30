import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { TripCard } from '@/components/listing/TripCard';
import { ButtonLink } from '@/components/ui/Button';
import { findTrips } from '@/lib/trips';
import { markets } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Stays: lodges, camps and villas',
  description: 'Safari lodges, tented camps, beach houses and guesthouses in Kenya, Tanzania, Zanzibar, Uganda and Rwanda, listed by verified local partners with full prices.',
  alternates: { canonical: '/stays' },
};
export const revalidate = 300;

const KINDS: [string, string][] = [
  ['Safari lodges and tented camps', 'Inside or beside the parks, often with guiding and meals included.'],
  ['Beach houses and villas', 'On the Kenyan coast and Zanzibar, from simple to private.'],
  ['Guesthouses and homestays', 'Near the parks and towns, run by local hosts.'],
];

export default async function Stays({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const sp = await searchParams;
  const market = markets.find((m) => m.slug === sp.market)?.slug;
  const stays = await findTrips({ type: 'stay', market, limit: 60 });
  return (
    <>
      <PageIntro eyebrow="Stays" title={<>Where you <em>wake up</em></>} lede="Lodges, camps, beach houses and guesthouses from verified local partners. Every stay shows its own prices by season and group size, and what is included." />
      <section aria-labelledby="stays-h" className="pb-[clamp(4rem,10vw,8rem)]">
        <div className="wrap">
          <h2 id="stays-h" className="sr-only">Stays</h2>
          <nav aria-label="Filter by country" className="flex flex-wrap gap-2">
            {[{ slug: '', label: 'Everywhere' }, ...markets.map((m) => ({ slug: m.slug, label: m.label }))].map((m) => {
              const on = (market ?? '') === m.slug;
              return <Link key={m.slug || 'all'} href={m.slug ? `/stays?market=${m.slug}` : '/stays'} aria-current={on ? 'page' : undefined} className={`press inline-flex min-h-11 items-center rounded-full border px-4 text-[0.875rem] font-medium ${on ? 'border-forest-900 bg-forest-900 text-ivory-50' : 'border-forest-900/20 text-forest-900 hover:border-forest-900/50'}`}>{m.label}</Link>;
            })}
          </nav>
          {stays.length ? (
            <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{stays.map((t) => <li key={t.slug}><TripCard t={t} /></li>)}</ul>
          ) : (
            <div className="mt-8 rounded-[var(--radius-panel)] bg-sand-100 p-8 md:p-12">
              <h3 className="display text-display-sm text-forest-900">The first stays are being verified</h3>
              <p className="mt-3 max-w-[60ch] text-charcoal-900">We list a lodge, camp or guesthouse only after our team has verified the business behind it, so this page fills one stay at a time. Tell us where and when, and we will suggest places to stay in your reply.</p>
              <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href={market ? `/plan?market=${market}` : '/plan'} arrow>Plan a journey</ButtonLink><ButtonLink href="/partners" variant="secondary">Run a lodge or camp? Apply</ButtonLink></div>
            </div>
          )}
          <p className="mt-6 text-[0.9375rem] text-stone-600">Need more filters? <Link href={`/experiences?type=stay${market ? `&market=${market}` : ''}`} className="link-underline font-medium text-forest-900">Search stays by budget, place and length</Link>.</p>
        </div>
      </section>
      <section aria-labelledby="kinds-h" className="section bg-sand-100">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <h2 id="kinds-h" className="display text-display-md text-forest-900 lg:col-span-4">Kinds of <em className="text-ochre-700">stay</em></h2>
          <ul className="grid gap-6 lg:col-span-7 lg:col-start-6">{KINDS.map(([t, d]) => <li key={t} className="border-t border-forest-900/15 pt-4"><p className="font-semibold text-forest-900">{t}</p><p className="mt-1 text-charcoal-900">{d}</p></li>)}</ul>
        </div>
      </section>
    </>
  );
}
