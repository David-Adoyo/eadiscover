import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { CinemaHero } from '@/components/guide/CinemaHero';
import { TripCard } from '@/components/listing/TripCard';
import { Points, Split } from '@/components/pages/Editorial';
import { InsetCard } from '@/components/pages/Cards';
import { InterestForm } from '@/components/forms/InterestForm';
import { ButtonLink } from '@/components/ui/Button';
import { CurrencyPicker, FxNote, FxRates } from '@/components/fx/Fx';
import { categories, categoryBySlug } from '@/lib/data';
import { experienceBySlug, experienceGuides } from '@/lib/experienceContent';
import { placeByKey } from '@/lib/guides/placeIndex';
import { findTrips } from '@/lib/trips';
import { getRates } from '@/lib/fx';
import { JsonLd, abs, pageMeta } from '@/lib/seo';

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ category: c.slug })); }

const plain = (s: string) => s.replace(/\*/g, '');

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const g = experienceBySlug(category);
  const c = categoryBySlug(category);
  return g && c ? pageMeta({ title: `${c.name} in East Africa: trips, places and tips`, description: g.lede, path: `/experiences/${g.slug}`, image: c.image }) : {};
}

function Title({ t }: { t: string }) {
  return <>{t.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : p))}</>;
}

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (category === 'celebrations') redirect('/celebrations');
  const cat = categoryBySlug(category);
  const g = experienceBySlug(category);
  if (!cat || !g) notFound();
  const [byCat, rates] = await Promise.all([findTrips({ category: cat.slug, limit: 12 }), getRates()]);
  const trips = byCat.length || !g.productType ? byCat : await findTrips({ type: g.productType, limit: 12 });
  const places = g.places.map(([k, why]) => ({ p: placeByKey(k), why })).filter((x) => x.p);
  const others = experienceGuides.filter((x) => x.slug !== g.slug);

  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: `${cat.name} in East Africa`,
    itemListElement: places.map(({ p }, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/destinations/${p!.key}`), name: p!.name })),
  };
  return (
    <>
      <JsonLd data={list} />
      <CinemaHero id="xp-title" title={plain(g.title)} lede={g.lede} image={cat.image} eyebrow="Experiences" crumbs={[{ label: 'Home', href: '/' }, { label: 'Experiences', href: '/experiences' }, { label: cat.name }]} />

      <Split id="about" title={<>What to <em>expect</em></>}>
        <div className="max-w-[62ch] space-y-5 text-[1.0625rem] leading-relaxed text-charcoal-900">{g.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}</div>
      </Split>

      <section aria-labelledby="trips-h" className="section pt-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="trips-h" className="display text-display-md text-forest-900">Trips from <em className="text-ochre-700">verified partners</em></h2>
            {trips.length > 0 && rates && <CurrencyPicker id="fxc" />}
          </div>
          <FxRates rates={rates} />
          {trips.length > 0 ? (
            <><ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <TripCard key={t.slug} t={t} />)}</ul><FxNote rates={rates} className="mt-3" />
              <p className="mt-6"><Link href="/experiences" className="link-underline font-medium text-forest-900">See every trip</Link></p></>
          ) : (
            <div className="mt-8 rounded-[var(--radius-panel)] bg-sand-100 p-8 md:p-12">
              <h3 className="display text-display-sm text-forest-900">No {cat.name.toLowerCase()} trips are listed yet</h3>
              <p className="mt-2 max-w-[58ch] text-charcoal-900">We publish trips only from local partners we have verified, so this page fills up one partner at a time. Tell us what you’re after and we’ll plan it with you in the meantime.</p>
              <div className="mt-5 flex flex-wrap gap-3"><ButtonLink href="/plan" arrow>Plan a journey</ButtonLink><ButtonLink href="/partners" variant="secondary">Run {cat.name.toLowerCase()} trips? Partner with us</ButtonLink></div>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="where-h" className="section bg-sand-100">
        <div className="wrap">
          <h2 id="where-h" className="display text-display-md text-forest-900">Where to <em className="text-ochre-700">go</em></h2>
          <ul className="mt-10 grid gap-x-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {places.map(({ p, why }) => (
              <li key={p!.key}>
                <InsetCard href={`/destinations/${p!.key}`} image={p!.image} title={p!.name} tag={p!.country} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" />
                <p className="mt-3 max-w-[40ch] text-stone-600">{why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Split id="know" title={<>Good to <em>know</em></>} intro="Our house rules and wildlife standards apply to every trip we list.">
        <Points items={g.know} />
        <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <Link href="/legal/house-rules" className="link-underline font-medium text-forest-900">House rules</Link>
          <Link href="/responsible-travel" className="link-underline font-medium text-forest-900">Responsible travel</Link>
          <Link href="/seasons" className="link-underline font-medium text-forest-900">When to go</Link>
        </p>
      </Split>

      <section aria-labelledby="ask-h" className="section on-dark bg-forest-950 text-ivory-50">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="ask-h" className="display text-display-md">Not sure <em className="text-ochre-200">where to start?</em></h2>
            <p className="mt-4 max-w-[44ch] text-ivory-50/75">Tell us what you have in mind. A person reads every message and replies by email, usually within two working days.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7"><InterestForm kind="enquiry" topic={`category:${cat.slug}`} cta="Send" tone="dark" withName withMessage /></div>
        </div>
      </section>

      <section aria-labelledby="more-h" className="section">
        <div className="wrap">
          <h2 id="more-h" className="display text-display-sm text-forest-900">More ways to <em className="text-ochre-700">travel</em></h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {others.map((o) => <li key={o.slug}><Link href={`/experiences/${o.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-forest-900/20 px-5 text-[0.9375rem] font-medium text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50">{categoryBySlug(o.slug)?.name}</Link></li>)}
            <li><Link href="/celebrations" className="inline-flex min-h-11 items-center rounded-full border border-forest-900/20 px-5 text-[0.9375rem] font-medium text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50">Celebrations</Link></li>
          </ul>
        </div>
      </section>
    </>
  );
}
