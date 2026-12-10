import Link from 'next/link';
import { ArtDirected, Photo } from '@/components/ui/Photo';
import { Emph, WordReveal } from '@/components/ui/WordReveal';
import { SampleBadge } from '@/components/ui/Badge';
import { ButtonLink, btnBase, variants } from '@/components/ui/Button';
import { TalkButton } from '@/components/layout/TalkButton';
import { SectionNav } from '@/components/guide/SectionNav';
import { MonthPicker } from '@/components/guide/MonthPicker';
import { GuideMap } from '@/components/guide/GuideMap';
import type { Guide, Source } from '@/lib/guides/types';
import { guideMaps } from '@/lib/guides/maps';
import { listings } from '@/lib/data';
import { img } from '@/lib/images.generated';
import { site } from '@/config/site';

const nav = [
  { id: 'places', label: 'Places' },
  { id: 'when', label: 'When to go' },
  { id: 'before', label: 'Before you go' },
  { id: 'questions', label: 'Questions' },
];

const SrcLink = ({ s, className = '', light = false }: { s?: Source; className?: string; light?: boolean }) =>
  s ? (
    <a href={s.url} rel="noopener" target="_blank" className={`link-underline text-[0.8125rem] ${light ? 'text-ivory-50/85' : 'text-stone-600 hover:text-forest-900'} ${className}`}>
      Source: {s.label}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : null;

const Arrow = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-3.5 w-3.5"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

function jsonLd(g: Guide) {
  const base = site.url;
  const url = `${base}/destinations/${g.slug}`;
  return [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base },
        { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${base}/destinations` },
        { '@type': 'ListItem', position: 3, name: g.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'TouristDestination', name: g.name, description: g.seoDesc, url,
      image: `${base}${img[g.hero.image].src}`,
      includesAttraction: g.places.map((p) => ({ '@type': 'TouristAttraction', name: p.name, description: p.line })),
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: g.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
}

export function CountryGuide({ g }: { g: Guide }) {
  const sample = listings.filter((l) => l.market === g.slug);
  const Src = ({ k, className = '', light = false }: { k: string; className?: string; light?: boolean }) => <SrcLink s={g.sources[k]} className={className} light={light} />;
  const pre = g.slug.slice(0, 3);
  const pinCss = g.places.map((p) => `.g-places:has([data-place="${p.slug}"]:is(:hover,:focus-within)) [data-pin="${p.slug}"]`).join(',') + '{--pin-on:1}';
  const map = guideMaps[g.slug]!;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(g)).replace(/</g, '\\u003c') }} />
      <style>{pinCss}</style>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section aria-labelledby={`${pre}-title`} className="pt-[var(--header-h)]">
        <div className="wrap pb-7 pt-[clamp(1.5rem,5svh,3.5rem)] text-center md:pb-9">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone-600">
            <ol className="inline-flex items-center gap-2">
              <li><Link href="/" className="link-underline hover:text-forest-900">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/destinations" className="link-underline hover:text-forest-900">Destinations</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-forest-900">{g.name}</li>
            </ol>
          </nav>
          <WordReveal id={`${pre}-title`} text={g.title} className="display mx-auto mt-4 max-w-[14ch] text-display-xl text-forest-900" />
          <p className="mx-auto mt-5 max-w-[46ch] text-lead text-stone-600">{g.lede}</p>
        </div>
        <div className="panel on-dark relative mx-3 aspect-[4/5] bg-forest-900 md:mx-[var(--gutter)] md:aspect-auto md:h-[min(78svh,50rem)] md:min-h-[26rem]">
          <div className="absolute inset-0 -z-10 animate-hero-settle"><ArtDirected id={g.hero.image} position={g.hero.position} /></div>
        </div>
        <dl className="wrap mt-5 grid grid-cols-2 gap-x-4 gap-y-4 text-forest-900 sm:grid-cols-3 md:grid-cols-5">
          {g.facts.map((f) => (
            <div key={f.label} className="min-w-0 border-t border-forest-900/15 pt-3">
              <dt className="text-[0.75rem] text-stone-600">{f.label}</dt>
              <dd className="mt-0.5 text-[0.9375rem] font-semibold tracking-[-0.01em]">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="relative z-30 -mb-14 mt-6"><SectionNav items={nav} /></div>

      {/* ── Intro ──────────────────────────────────────────── */}
      <section aria-labelledby={`${pre}-intro`} className="section pt-28">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <h2 id={`${pre}-intro`} data-reveal className="display text-display-lg text-forest-900 lg:col-span-7 [&_em]:text-ochre-700"><Emph text={g.intro.heading} /></h2>
          <div data-reveal style={{ ['--i' as string]: 1 }} className="space-y-5 text-lead text-charcoal-900 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <p>{g.intro.paras[0]}</p>
            <p className="text-stone-600">{g.intro.paras[1]}</p>
          </div>
        </div>
      </section>

      {/* ── Places + map ───────────────────────────────────── */}
      <section id="places" aria-labelledby={`${pre}-places-title`} className="g-places section pt-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id={`${pre}-places-title`} className="display text-display-md text-forest-900 [&_em]:text-ochre-700"><Emph text={g.placesHeading} /></h2>
            <p className="max-w-[40ch] text-stone-600">Full guides to each place are being written with local experts. Point at a place to find it on the map.</p>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="panel relative bg-sand-200/60 p-3 lg:sticky lg:top-[calc(var(--header-h)+4.5rem)]">
                <div className="mx-auto max-h-[calc(100svh-var(--header-h)-7rem)] max-w-full" style={{ aspectRatio: map.viewBox.split(' ').slice(2).join('/') }}><GuideMap data={map} guide={g} /></div>
                <p className="px-2 pb-1 text-[0.75rem] text-stone-600">Locations approximate. Outline: Natural Earth.</p>
              </div>
            </div>
            <div className="space-y-14 lg:col-span-7">
              {g.regions.map((r) => (
                <div key={r.id}>
                  <div className="border-t border-forest-900/15 pt-5">
                    <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{r.name}</h3>
                    <p className="mt-1 text-stone-600">{r.line}</p>
                  </div>
                  <ul className="mt-6 grid gap-x-4 gap-y-8 sm:grid-cols-2">
                    {g.places.filter((p) => p.region === r.id).map((p) => {
                      const n = g.places.indexOf(p) + 1;
                      return (
                        <li key={p.slug} id={`place-${p.slug}`} data-place={p.slug} className="group scroll-mt-40">
                          <Link href={p.href ?? `/destinations/${g.slug}/${p.slug}`} className="block">
                            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                              <Photo id={p.image} sizes="(min-width:1024px) 28vw, (min-width:640px) 50vw, 100vw" position={p.position} className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.05]" />
                              <span aria-hidden className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-forest-900 text-[0.8125rem] font-semibold text-ivory-50">{n}</span>
                            </div>
                            <div className="mt-4 flex items-start justify-between gap-3">
                              <h4 className="text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-forest-900">{p.name}</h4>
                              <span aria-hidden className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-900 text-ivory-50 transition-transform duration-[var(--duration-base)] group-hover:-rotate-45"><Arrow /></span>
                            </div>
                            <p className="mt-2 text-charcoal-900">{p.line}</p>
                            <p className="mt-3 text-[0.8125rem] font-medium text-ochre-700">Full guide coming</p>
                          </Link>
                          {p.note && <p className="mt-3 rounded-[var(--radius-card)] bg-ochre-100 p-3 text-[0.875rem] text-forest-900">{p.note}</p>}
                          {p.source && <Src k={p.source} className="mt-2 inline-block" />}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Interlude: the coast ───────────────────────────── */}
      <section aria-labelledby={`${pre}-interlude`} className="px-3 md:px-[var(--gutter)]">
        <div className="panel on-dark relative bg-forest-900 text-ivory-50 md:flex md:min-h-[min(80svh,46rem)] md:items-end">
          <div className="relative aspect-[3/2] md:absolute md:inset-0 md:-z-10 md:aspect-auto"><Photo id={g.interlude.image} sizes="100vw" position={g.interlude.position} /></div>
          <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_top,rgba(15,30,27,0.82)_0%,rgba(15,30,27,0.35)_45%,transparent_70%)] md:block" />
          <div className="grid w-full gap-6 p-6 md:grid-cols-12 md:p-12">
            <h2 id={`${pre}-interlude`} data-reveal className="display text-display-lg md:col-span-7 [&_em]:text-ochre-300"><Emph text={g.interlude.heading} /></h2>
            <div data-reveal style={{ ['--i' as string]: 1 }} className="md:col-span-4 md:col-start-9 md:self-end">
              <p className="text-lead text-ivory-50">{g.interlude.body}</p>
              {g.interlude.source && <Src k={g.interlude.source} light className="mt-3 inline-block" />}
            </div>
          </div>
        </div>
      </section>

      {/* ── When to go ─────────────────────────────────────── */}
      <section id="when" aria-labelledby={`${pre}-when`} className="section scroll-mt-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id={`${pre}-when`} className="display text-display-md text-forest-900">When to <em className="text-ochre-700">go</em></h2>
            <ul className="flex flex-wrap gap-4 text-[0.875rem] text-forest-900" aria-label="Key">
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-ochre-200" />Dry season</li>
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-300" />Long rains</li>
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-200" />Short rains</li>
              {g.flagLabel && <li className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-forest-900" />{g.flagLabel}</li>}
            </ul>
          </div>
          <div className="mt-8"><MonthPicker months={g.months} flagLabel={g.flagLabel} flagShort={g.flagShort} /></div>
          <div className="mt-5 flex flex-col gap-1 text-[0.8125rem] text-stone-600 md:flex-row md:flex-wrap md:gap-x-6">
            <p>{g.monthsNote}</p>
            {g.monthSources.map((k) => <Src key={k} k={k} />)}
          </div>
        </div>
      </section>

      {/* ── Responsible travel ─────────────────────────────── */}
      <section aria-labelledby={`${pre}-resp`} className="section pt-0">
        <div className="wrap grid items-center gap-8 lg:grid-cols-12">
          <div className="panel relative aspect-[4/3] bg-forest-900 lg:col-span-6"><Photo id={g.responsible.image} sizes="(min-width:1024px) 50vw, 100vw" /></div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[0.9375rem] font-medium text-ochre-700">Travel well</p>
            <h2 id={`${pre}-resp`} className="display mt-2 text-display-md text-forest-900"><Emph text={g.responsible.heading} /></h2>
            <p className="mt-5 text-lead text-charcoal-900">{g.responsible.body}</p>
            {g.responsible.source && <Src k={g.responsible.source} className="mt-3 inline-block" />}
            <p className="mt-5 text-stone-600">Our own measurable commitments are being agreed with our first partners. <Link href="/responsible-travel" className="link-underline text-forest-900">Read our approach</Link>.</p>
          </div>
        </div>
      </section>

      {/* ── Before you go ──────────────────────────────────── */}
      <section id="before" aria-labelledby={`${pre}-before`} className="section scroll-mt-24 bg-sand-100">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id={`${pre}-before`} className="display text-display-md text-forest-900">Before <em className="text-ochre-700">you go</em></h2>
            <p className="text-[0.875rem] text-stone-600">Checked against official sources on {g.checked}. Rules change: always confirm before you travel.</p>
          </div>
          <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {g.practicals.map((p, i) => (
              <li key={p.title} data-reveal style={{ ['--i' as string]: i }} className={`flex flex-col rounded-[var(--radius-panel)] p-6 md:p-7 ${p.urgent ? 'bg-forest-900 text-ivory-50' : 'bg-paper text-forest-900'}`}>
                {p.urgent && <span className="mb-4 inline-flex w-fit rounded-full bg-ochre-300 px-3 py-1 text-[0.75rem] font-semibold text-forest-950">{p.urgent}</span>}
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.02em]">{p.title}</h3>
                <p className={`mt-3 flex-1 ${p.urgent ? 'text-ivory-50/90' : 'text-charcoal-900'}`}>{p.body}</p>
                <a href={g.sources[p.source]!.url} rel="noopener" target="_blank" className={`link-underline mt-5 inline-flex w-fit items-center gap-2 text-[0.875rem] font-medium ${p.urgent ? 'text-ivory-50' : 'text-forest-900'}`}>{g.sources[p.source]!.label}<Arrow /><span className="sr-only"> (opens in a new tab)</span></a>
              </li>
            ))}
            {sample.map((l) => (
              <li key={l.id} className="group relative overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                <Link href={`/experiences/${l.category}/${l.id}`} className="flex h-full min-h-[18rem] flex-col justify-end">
                  <div className="absolute inset-0"><Photo id={l.image} sizes="(min-width:1024px) 33vw, 100vw" className="transition-transform duration-[1200ms] group-hover:scale-[1.05]" /></div>
                  <SampleBadge className="absolute left-3 top-3" />
                  <span className="relative m-2 rounded-[var(--radius-card)] bg-paper p-4 text-forest-900">
                    <span className="block text-[0.8125rem] text-stone-600">Experience idea · {l.duration}</span>
                    <span className="mt-0.5 block text-[1.125rem] font-semibold leading-tight tracking-[-0.02em]">{l.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Questions ──────────────────────────────────────── */}
      <section id="questions" aria-labelledby={`${pre}-faq`} className="section scroll-mt-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id={`${pre}-faq`} className="display text-display-md text-forest-900">{g.name}, <em className="text-ochre-700">answered</em></h2>
            <p className="mt-4 text-stone-600">Something we haven’t covered? <TalkButton topic={`market:${g.slug}`} className="link-underline cursor-pointer text-forest-900">Ask us directly</TalkButton>.</p>
          </div>
          <div className="lg:col-span-8">
            {g.faqs.map((f) => (
              <details key={f.q} className="group border-b border-forest-900/15 first:border-t">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[1.125rem] font-semibold tracking-[-0.015em] text-forest-900 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand-200 transition-transform duration-[var(--duration-base)] group-open:rotate-45">
                    <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </span>
                </summary>
                <div className="pb-6 pr-12">
                  <p className="max-w-[62ch] text-charcoal-900">{f.a}</p>
                  {f.source && <Src k={f.source} className="mt-3 inline-block" />}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Begin ──────────────────────────────────────────── */}
      <section aria-labelledby={`${pre}-begin`} className="px-3 pb-3 md:px-[var(--gutter)]">
        <div className="panel on-dark grid bg-forest-900 text-ivory-50 md:grid-cols-2">
          <div className="relative aspect-[3/2] md:aspect-auto md:min-h-[34rem]"><Photo id={g.begin.image} position={g.begin.position} sizes="(min-width:768px) 50vw, 100vw" /></div>
          <div className="flex flex-col items-start justify-center px-6 py-12 md:px-12 lg:px-16">
            <h2 id={`${pre}-begin`} data-reveal className="display max-w-[14ch] text-[clamp(2.5rem,1rem+3.6vw,5rem)] leading-[0.95] [&_em]:text-ochre-300"><Emph text={g.begin.heading} /></h2>
            <p data-reveal style={{ ['--i' as string]: 1 }} className="mt-6 max-w-[42ch] text-lead text-ivory-50">{g.begin.body}</p>
            <div data-reveal style={{ ['--i' as string]: 2 }} className="mt-8 flex flex-wrap gap-2.5">
              <ButtonLink href={`/plan?market=${g.slug}`} variant="ochre">Plan your journey</ButtonLink>
              <TalkButton topic={`market:${g.slug}`} className={`${btnBase} ${variants.light}`}>Talk to us</TalkButton>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sources ────────────────────────────────────────── */}
      <section aria-labelledby={`${pre}-sources`} className="wrap py-12">
        <h2 id={`${pre}-sources`} className="text-[0.9375rem] font-semibold text-forest-900">Sources for this guide</h2>
        <p className="mt-1 text-[0.8125rem] text-stone-600">Last checked {g.checked}. Photographs are credited on our <Link href="/credits" className="link-underline text-forest-900">credits page</Link>.</p>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-[0.8125rem] sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(g.sources).map((s) => (
            <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="link-underline text-stone-600 hover:text-forest-900">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
          ))}
        </ul>
      </section>
    </>
  );
}
