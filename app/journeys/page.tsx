import type { Metadata } from 'next';
import Link from 'next/link';
import { CinemaHero } from '@/components/guide/CinemaHero';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import { TripCard } from '@/components/listing/TripCard';
import { FxNote, FxRates } from '@/components/fx/Fx';
import { journeys } from '@/lib/journeys';
import { placeByKey } from '@/lib/guides/placeIndex';
import { findTrips } from '@/lib/trips';
import { getRates } from '@/lib/fx';
import { JsonLd, abs, pageMeta } from '@/lib/seo';

export const revalidate = 300;
export const metadata: Metadata = pageMeta({
  title: 'East Africa journeys: safari, gorilla and coast routes',
  description: 'Six ways to shape a trip across Kenya, Tanzania, Zanzibar, Uganda and Rwanda, with the places, the time each needs and the best season. Plan any of them with us.',
  path: '/journeys', image: 'tanzania',
});

const em = (t: string) => t.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : p));

export default async function Journeys() {
  const [trips, rates] = await Promise.all([findTrips({ type: 'safari', limit: 6 }), getRates()]);
  const list = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'East Africa journeys', itemListElement: journeys.map((j, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/journeys/${j.slug}`), name: j.title.replace(/\*/g, '') })) };
  return (
    <>
      <JsonLd data={list} />
      <CinemaHero id="jr-title" title="Journeys" lede="Six ways to shape a trip across East Africa: the places, how long each needs and when to go. Start from one and we’ll fit it to you." image="tanzania" position="50% 60%" eyebrow="Routes across borders" crumbs={[{ label: 'Home', href: '/' }, { label: 'Journeys' }]} />

      <section aria-labelledby="jr-list" className="section">
        <div className="wrap">
          <h2 id="jr-list" className="display text-display-md text-forest-900">Start <em className="text-ochre-700">somewhere</em></h2>
          <p className="mt-4 max-w-[60ch] text-stone-600">These are routes, not packages. Lengths are estimates and there are no prices here: the trip is built with a verified local partner around your dates, group and budget.</p>
          <ol className="mt-12 grid gap-x-4 gap-y-14 md:grid-cols-2">
            {journeys.map((j, i) => (
              <li key={j.slug}>
                <Link href={`/journeys/${j.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-sand-200">
                    <Photo id={j.image} sizes="(min-width:768px) 50vw, 100vw" position={j.position} className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                    <span className="absolute left-5 top-5 rounded-full bg-ivory-50/90 px-3 py-1 text-[0.75rem] font-semibold tabular-nums text-forest-900">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="caps mt-5 text-[0.6875rem] text-ochre-700">{j.countries} · {j.length}</p>
                  <h3 className="display mt-2 text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1] text-forest-900 [&_em]:text-ochre-700">{em(j.title)}</h3>
                  <p className="mt-3 max-w-[52ch] text-stone-600">{j.summary}</p>
                  <p className="mt-3 text-[0.9375rem] text-charcoal-900">{j.stops.map((s) => placeByKey(s.place)?.name).join(' → ')}</p>
                  <span className="link-underline mt-4 inline-block font-medium text-forest-900">See the route</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {trips.length > 0 && (
        <section aria-labelledby="jr-trips" className="section bg-sand-100">
          <div className="wrap">
            <FxRates rates={rates} />
            <h2 id="jr-trips" className="display text-display-md text-forest-900">Multi-day trips from <em className="text-ochre-700">verified partners</em></h2>
            <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <TripCard key={t.slug} t={t} />)}</ul>
            <FxNote rates={rates} className="mt-3" />
          </div>
        </section>
      )}

      <section aria-labelledby="jr-own" className="section on-dark bg-forest-950 text-ivory-50">
        <div className="wrap max-w-[52rem] text-center">
          <h2 id="jr-own" className="display text-display-md">Or make your <em className="text-ochre-200">own</em></h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-ivory-50/75">Tell us where you’re drawn, when you can travel and who’s coming. A person reads every request and replies by email.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href="/plan" variant="ochre" arrow>Plan a journey</ButtonLink><ButtonLink href="/seasons" variant="outline-light">When to go</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
