import Link from 'next/link';
import { ArtDirected, Photo } from '@/components/ui/Photo';
import { Emph, WordReveal } from '@/components/ui/WordReveal';
import { SampleBadge } from '@/components/ui/Badge';
import { ButtonLink, btnBase, variants } from '@/components/ui/Button';
import { TalkButton } from '@/components/layout/TalkButton';
import { MonthPicker } from '@/components/guide/MonthPicker';
import { GuideMap } from '@/components/guide/GuideMap';
import { SaveButton } from '@/components/ui/SaveButton';
import type { Guide, Place, Source } from '@/lib/guides/types';
import type { PlaceDetail } from '@/lib/guides/places';
import { guideMaps } from '@/lib/guides/maps';
import { listings } from '@/lib/data';
import { img } from '@/lib/images.generated';
import { site } from '@/config/site';
import { TripCard } from '@/components/listing/TripCard';
import type { Trip } from '@/lib/trips';

const Arrow = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-3.5 w-3.5"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const SrcLink = ({ s, className = '' }: { s: Source; className?: string }) => (
  <a href={s.url} rel="noopener" target="_blank" className={`link-underline text-[0.8125rem] text-stone-600 hover:text-forest-900 ${className}`}>
    {s.label}<span className="sr-only"> (opens in a new tab)</span>
  </a>
);

export function placeSources(g: Guide, d: PlaceDetail): Source[] {
  const keys = new Set([...(d.sources ?? []), ...g.monthSources]);
  return [...[...keys].map((k) => g.sources[k]).filter((s): s is Source => !!s), ...(d.extra ?? [])];
}

export function PlacePage({ g, p, d, trips = [] }: { g: Guide; p: Place; d: PlaceDetail; trips?: Trip[] }) {
  const map = guideMaps[g.slug]!;
  const region = g.regions.find((r) => r.id === p.region);
  const nearby = g.places.filter((x) => x.slug !== p.slug && !x.href).sort((a, b) => Number(b.region === p.region) - Number(a.region === p.region)).slice(0, 3);
  const sample = trips.length ? [] : listings.filter((l) => l.market === g.slug);
  const sources = placeSources(g, d);
  const url = `${site.url}/destinations/${g.slug}/${p.slug}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
      { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${site.url}/destinations` },
      { '@type': 'ListItem', position: 3, name: g.name, item: `${site.url}/destinations/${g.slug}` },
      { '@type': 'ListItem', position: 4, name: p.name, item: url },
    ] },
    { '@context': 'https://schema.org', '@type': 'TouristDestination', name: p.name, description: p.line, url, image: `${site.url}${img[p.image].src}`, containedInPlace: { '@type': 'Country', name: g.slug === 'zanzibar' ? 'Tanzania' : g.name } },
  ];
  const glance = [
    { label: 'Country', value: g.slug === 'zanzibar' ? 'Zanzibar, Tanzania' : g.name },
    { label: 'Region', value: region?.name ?? '' },
    { label: 'Getting there', value: d.gateway },
    { label: 'Best time', value: d.bestTime.split('.')[0]! },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <style>{`[data-pin="${p.slug}"]{--pin-on:1}`}</style>

      {/* ── Hero ── */}
      <section aria-labelledby="pl-title" className="pt-[var(--header-h)]">
        <div className="wrap pb-7 pt-[clamp(1.5rem,5svh,3.5rem)] text-center md:pb-9">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone-600">
            <ol className="inline-flex flex-wrap items-center justify-center gap-2">
              <li><Link href="/" className="link-underline hover:text-forest-900">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/destinations" className="link-underline hover:text-forest-900">Destinations</Link></li>
              <li aria-hidden>/</li>
              <li><Link href={`/destinations/${g.slug}`} className="link-underline hover:text-forest-900">{g.name}</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-forest-900">{p.name}</li>
            </ol>
          </nav>
          <WordReveal id="pl-title" text={`*${p.name}*`} className="display mx-auto mt-4 max-w-[16ch] text-display-xl text-forest-900" />
          <p className="mx-auto mt-5 max-w-[48ch] text-lead text-stone-600">{p.line}</p>
        </div>
        <div className="panel on-dark relative mx-3 aspect-[4/5] bg-forest-900 sm:aspect-[4/3] md:mx-[var(--gutter)] md:aspect-auto md:h-[min(78svh,50rem)] md:min-h-[26rem]">
          <div className="absolute inset-0 -z-10 animate-hero-settle"><ArtDirected id={p.image} position={p.position} /></div>
          <div className="absolute right-3 top-3 md:right-5 md:top-5"><SaveButton id={`place:${g.slug}/${p.slug}`} label={p.name} /></div>
        </div>
        <dl className="wrap mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-forest-900 md:grid-cols-4">
          {glance.map((f) => (
            <div key={f.label} className="min-w-0 border-t border-forest-900/15 pt-3">
              <dt className="text-[0.75rem] text-stone-600">{f.label}</dt>
              <dd className="mt-0.5 text-[0.9375rem] font-semibold tracking-[-0.01em]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Intro ── */}
      <section aria-labelledby="pl-intro" className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <h2 id="pl-intro" data-reveal className="display text-display-lg text-forest-900 lg:col-span-7 [&_em]:text-ochre-700"><Emph text={d.tagline} /></h2>
          <div data-reveal style={{ ['--i' as string]: 1 }} className="space-y-5 text-lead text-charcoal-900 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <p>{d.intro[0]}</p>
            <p className="text-stone-600">{d.intro[1]}</p>
          </div>
        </div>
      </section>

      {/* ── Highlights ── */}
      <section aria-labelledby="pl-high" className="section pt-0">
        <div className="wrap">
          <h2 id="pl-high" className="display text-display-md text-forest-900">What to <em className="text-ochre-700">do here</em></h2>
          <ol className={`mt-10 grid gap-3 md:grid-cols-2 ${d.highlights.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {d.highlights.map((h, i) => (
              <li key={h.title} data-reveal style={{ ['--i' as string]: i }} className="flex flex-col rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-7">
                <span aria-hidden className="display text-[3rem] leading-none text-ochre-700">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 text-[1.25rem] font-semibold tracking-[-0.02em] text-forest-900">{h.title}</h3>
                <p className="mt-3 text-charcoal-900">{h.body}</p>
              </li>
            ))}
          </ol>
          {d.goodToKnow && (
            <div className="mt-3 flex flex-col gap-2 rounded-[var(--radius-panel)] bg-forest-900 p-6 text-ivory-50 md:flex-row md:items-center md:gap-6 md:p-7">
              <span className="inline-flex w-fit shrink-0 rounded-full bg-ochre-300 px-3 py-1 text-[0.75rem] font-semibold text-forest-950">Good to know</span>
              <p className="text-ivory-50/90">{d.goodToKnow}</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Getting there + map ── */}
      <section aria-labelledby="pl-where" className="section bg-sand-100">
        <div className="wrap grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="panel bg-paper p-3">
              <div className="mx-auto max-h-[70svh] max-w-full" style={{ aspectRatio: map.viewBox.split(' ').slice(2).join('/') }}><GuideMap data={map} guide={g} /></div>
              <p className="px-2 pb-1 text-[0.75rem] text-stone-600">{p.name} is highlighted. Locations approximate. Outline: Natural Earth.</p>
            </div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 id="pl-where" className="display text-display-md text-forest-900">Getting <em className="text-ochre-700">there</em></h2>
            <p className="mt-5 text-lead text-charcoal-900">{d.gettingThere}</p>
            {region && <p className="mt-5 text-stone-600"><span className="font-semibold text-forest-900">{region.name}.</span> {region.line}</p>}
            <Link href={`/destinations/${g.slug}#before`} className="link-underline mt-6 inline-flex items-center gap-2 font-medium text-forest-900">Entry rules and health advice for {g.slug === 'zanzibar' ? 'Zanzibar' : g.name}<Arrow /></Link>
          </div>
        </div>
      </section>

      {/* ── When to go ── */}
      <section aria-labelledby="pl-when" className="section">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <h2 id="pl-when" className="display text-display-md text-forest-900 lg:col-span-5">When to <em className="text-ochre-700">go</em></h2>
            <p className="max-w-[56ch] text-lead text-charcoal-900 lg:col-span-7">{d.bestTime}</p>
          </div>
          <div className="mt-8"><MonthPicker months={g.months} flagLabel={g.flagLabel} flagShort={g.flagShort} /></div>
          <p className="mt-5 text-[0.8125rem] text-stone-600">Months shown for {g.slug === 'zanzibar' ? 'Zanzibar' : `${g.name} as a whole`}. {g.monthsNote}</p>
        </div>
      </section>

      {/* ── Nearby ── */}
      {nearby.length > 0 && (
        <section aria-labelledby="pl-near" className="section pt-0">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="pl-near" className="display text-display-md text-forest-900">Pair it <em className="text-ochre-700">with</em></h2>
              <Link href={`/destinations/${g.slug}`} className="link-underline inline-flex items-center gap-2 font-medium text-forest-900">All of {g.name}<Arrow /></Link>
            </div>
            <ul className="mt-10 grid gap-x-4 gap-y-8 md:grid-cols-3">
              {nearby.map((n) => (
                <li key={n.slug} className="group">
                  <Link href={`/destinations/${g.slug}/${n.slug}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                      <Photo id={n.image} position={n.position} sizes="(min-width:768px) 33vw, 100vw" className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.05]" />
                    </div>
                    <div className="mt-4 flex items-start justify-between gap-3">
                      <h3 className="text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-forest-900">{n.name}</h3>
                      <span aria-hidden className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-900 text-ivory-50 transition-transform duration-[var(--duration-base)] group-hover:-rotate-45"><Arrow /></span>
                    </div>
                    <p className="mt-2 line-clamp-3 text-charcoal-900">{n.line}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Partner trips that visit this place ── */}
      {trips.length > 0 && (
        <section aria-labelledby="pl-trips" className="section pt-0">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="pl-trips" className="display text-display-md text-forest-900">Trips that visit <em className="text-ochre-700">{p.name}</em></h2>
              <Link href={`/experiences?place=${g.slug}/${p.slug}`} className="link-underline text-[0.9375rem] font-medium text-forest-900">See all</Link>
            </div>
            <p className="mt-3 max-w-[56ch] text-stone-600">From verified local partners, with their route and prices.</p>
            <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{trips.slice(0, 6).map((t) => <TripCard key={t.slug} t={t} />)}</ul>
          </div>
        </section>
      )}

      {/* ── Sample listings ── */}
      {sample.length > 0 && (
        <section aria-labelledby="pl-ideas" className="section pt-0">
          <div className="wrap">
            <h2 id="pl-ideas" className="display text-display-md text-forest-900">Experience <em className="text-ochre-700">ideas</em></h2>
            <p className="mt-3 max-w-[56ch] text-stone-600">Samples that show how listings from verified local partners will look. They aren’t bookable yet.</p>
            <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {sample.map((l) => (
                <li key={l.id} className="group relative overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                  <Link href={`/experiences/${l.category}/${l.id}`} className="flex h-full min-h-[18rem] flex-col justify-end">
                    <div className="absolute inset-0"><Photo id={l.image} sizes="(min-width:1024px) 33vw, 100vw" className="transition-transform duration-[1200ms] group-hover:scale-[1.05]" /></div>
                    <SampleBadge className="absolute left-3 top-3" />
                    <span className="relative m-2 rounded-[var(--radius-card)] bg-paper p-4 text-forest-900">
                      <span className="block text-[0.8125rem] text-stone-600">{l.place} · {l.duration}</span>
                      <span className="mt-0.5 block text-[1.125rem] font-semibold leading-tight tracking-[-0.02em]">{l.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Begin ── */}
      <section aria-labelledby="pl-begin" className="px-3 pb-3 md:px-[var(--gutter)]">
        <div className="panel on-dark grid bg-forest-900 text-ivory-50 md:grid-cols-2">
          <div className="relative aspect-[3/2] md:aspect-auto md:min-h-[30rem]"><Photo id={g.begin.image === p.image ? g.hero.image : g.begin.image} position={g.begin.image === p.image ? g.hero.position : g.begin.position} sizes="(min-width:768px) 50vw, 100vw" /></div>
          <div className="flex flex-col items-start justify-center px-6 py-12 md:px-12 lg:px-16">
            <h2 id="pl-begin" data-reveal className="display max-w-[14ch] text-[clamp(2.5rem,1rem+3.6vw,4.5rem)] leading-[0.95]">Plan {p.name} <em className="text-ochre-300">with us.</em></h2>
            <p data-reveal style={{ ['--i' as string]: 1 }} className="mt-6 max-w-[42ch] text-lead text-ivory-50">Tell us when you can travel. A person replies with ideas for where to stay, how long to give it and what to pair it with.</p>
            <div data-reveal style={{ ['--i' as string]: 2 }} className="mt-8 flex flex-wrap gap-2.5">
              <ButtonLink href={`/plan?market=${g.slug}&place=${p.slug}`} variant="ochre">Plan your journey</ButtonLink>
              <TalkButton topic={`destination:${g.slug}/${p.slug}`} className={`${btnBase} ${variants.light}`}>Talk to us</TalkButton>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sources ── */}
      <section aria-labelledby="pl-sources" className="wrap py-12">
        <h2 id="pl-sources" className="text-[0.9375rem] font-semibold text-forest-900">Sources</h2>
        <p className="mt-1 text-[0.8125rem] text-stone-600">Last checked {g.checked}. Travel times are approximate. Photograph: {img[p.image].credit}, credited on our <Link href="/credits" className="link-underline text-forest-900">credits page</Link>.</p>
        {sources.length > 0 && (
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {sources.map((s) => <li key={s.url}><SrcLink s={s} /></li>)}
          </ul>
        )}
      </section>
    </>
  );
}
