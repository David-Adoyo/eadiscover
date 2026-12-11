import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CinemaHero } from '@/components/guide/CinemaHero';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import { Split } from '@/components/pages/Editorial';
import { InterestForm } from '@/components/forms/InterestForm';
import { journeys, journeyBySlug } from '@/lib/journeys';
import { placeByKey } from '@/lib/guides/placeIndex';
import { JsonLd, abs, pageMeta } from '@/lib/seo';

export const dynamicParams = false;
export function generateStaticParams() { return journeys.map((j) => ({ slug: j.slug })); }

const plain = (t: string) => t.replace(/\*/g, '');
const em = (t: string) => t.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : p));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const j = journeyBySlug((await params).slug);
  return j ? pageMeta({ title: `${plain(j.title)}: route and best time`, description: `${j.summary}`.slice(0, 160), path: `/journeys/${j.slug}`, image: j.image }) : {};
}

export default async function JourneyPage({ params }: { params: Promise<{ slug: string }> }) {
  const j = journeyBySlug((await params).slug);
  if (!j) notFound();
  const others = journeys.filter((x) => x.slug !== j.slug).slice(0, 3);
  const plan = `/plan?journey=${j.slug}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'TouristTrip', name: plain(j.title), description: j.summary, url: abs(`/journeys/${j.slug}`),
    touristType: j.interests,
    itinerary: { '@type': 'ItemList', itemListElement: j.stops.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristDestination', name: placeByKey(s.place)?.name, url: abs(`/destinations/${s.place}`) } })) },
  };
  return (
    <>
      <JsonLd data={ld} />
      <CinemaHero id="j-title" title={plain(j.title)} lede={j.summary} image={j.image} position={j.position} eyebrow={`Journey · ${j.countries}`}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Journeys', href: '/journeys' }, { label: j.countries }]}
        action={<ButtonLink href={plan} variant="ochre" arrow>Plan this journey</ButtonLink>} />

      <section aria-label="At a glance">
        <dl className="wrap mt-6 grid grid-cols-1 gap-x-4 gap-y-4 text-forest-900 sm:grid-cols-3">
          {[['Countries', j.countries], ['Length', `${j.length} (estimate)`], ['Best time', j.best]].map(([k, v]) => (
            <div key={k} className="min-w-0 border-t border-forest-900/15 pt-3"><dt className="caps text-[0.625rem] text-stone-600">{k}</dt><dd className="mt-1 font-medium">{v}</dd></div>
          ))}
        </dl>
      </section>

      <Split id="route" title={<>The <em>route</em></>} intro="Nights are a guide. Your partner adjusts them to your dates, pace and the season.">
        <ol className="relative grid gap-10 border-l border-forest-900/15 pl-8">
          {j.stops.map((s, i) => {
            const p = placeByKey(s.place);
            if (!p) return null;
            return (
              <li key={s.place} className="relative">
                <span aria-hidden className="absolute -left-[2.6rem] top-1 grid h-5 w-5 place-items-center rounded-full bg-ochre-500 text-[0.625rem] font-bold text-forest-950">{i + 1}</span>
                <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
                  <div>
                    <p className="caps text-[0.6875rem] text-ochre-700">{s.stay} · {p.country}</p>
                    <h3 className="mt-1 text-[1.375rem] font-semibold text-forest-900">{p.name}</h3>
                    <p className="mt-2 text-stone-600">{s.why}</p>
                    <Link href={`/destinations/${p.key}`} className="link-underline mt-3 inline-block text-[0.9375rem] font-medium text-forest-900">{p.name} guide</Link>
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand-200"><Photo id={p.image} sizes="(min-width:640px) 12rem, 100vw" /></div>
                </div>
              </li>
            );
          })}
        </ol>
      </Split>

      <Split id="know" title={<>Good to <em>know</em></>} className="bg-sand-100">
        <ul className="grid gap-5">{j.know.map((k) => <li key={k} className="border-t border-forest-900/15 pt-4 text-charcoal-900">{k}</li>)}</ul>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <Link href="/seasons" className="link-underline font-medium text-forest-900">Seasons, month by month</Link>
          <Link href="/legal/house-rules" className="link-underline font-medium text-forest-900">House rules</Link>
          <Link href="/trust" className="link-underline font-medium text-forest-900">How we check partners</Link>
        </p>
      </Split>

      <section aria-labelledby="j-ask" className="section on-dark bg-forest-950 text-ivory-50">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="j-ask" className="display text-display-md">Make it <em className="text-ochre-200">yours</em></h2>
            <p className="mt-4 max-w-[44ch] text-ivory-50/75">Use the full planner, or send a quick note about this route. A person reads every message and replies by email.</p>
            <div className="mt-6"><ButtonLink href={plan} variant="ochre" arrow>Open the planner</ButtonLink></div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7"><InterestForm kind="enquiry" topic={`journey:${j.slug}`} cta="Send" tone="dark" withName withMessage messageLabel="Dates, who’s coming, anything to change" /></div>
        </div>
      </section>

      <section aria-labelledby="j-more" className="section">
        <div className="wrap">
          <h2 id="j-more" className="display text-display-sm text-forest-900">More <em className="text-ochre-700">journeys</em></h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}><Link href={`/journeys/${o.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand-200"><Photo id={o.image} sizes="(min-width:768px) 33vw, 100vw" position={o.position} className="transition-transform duration-700 group-hover:scale-[1.03]" /></div>
                <p className="caps mt-3 text-[0.625rem] text-ochre-700">{o.countries}</p>
                <h3 className="display mt-1 text-[1.375rem] leading-[1] text-forest-900 [&_em]:text-ochre-700">{em(o.title)}</h3>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
