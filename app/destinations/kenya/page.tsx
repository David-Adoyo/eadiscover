import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtDirected, Photo } from '@/components/ui/Photo';
import { WordReveal } from '@/components/ui/WordReveal';
import { SampleBadge } from '@/components/ui/Badge';
import { ButtonLink, btnBase, variants } from '@/components/ui/Button';
import { TalkButton } from '@/components/layout/TalkButton';
import { SectionNav } from '@/components/kenya/SectionNav';
import { MonthPicker } from '@/components/kenya/MonthPicker';
import { KenyaMap } from '@/components/kenya/KenyaMap';
import { CHECKED, facts, faqs, months, places, practicals, regions, sources, type SourceKey } from '@/lib/content/kenya';
import { listings } from '@/lib/data';
import { img } from '@/lib/images.generated';
import { site } from '@/config/site';

const TITLE = 'Kenya travel guide: safari, coast and when to go';
const DESC = 'Plan a trip to Kenya: the Maasai Mara, Amboseli, Samburu, Laikipia and the Swahili coast, month-by-month seasons, and the entry rules you need before you fly.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/destinations/kenya' },
  openGraph: { title: TITLE, description: DESC, images: [{ url: img.keMaraDawn.src, width: img.keMaraDawn.width, height: img.keMaraDawn.height, alt: img.keMaraDawn.alt }] },
};

const nav = [
  { id: 'places', label: 'Places' },
  { id: 'when', label: 'When to go' },
  { id: 'before', label: 'Before you go' },
  { id: 'questions', label: 'Questions' },
];

const Src = ({ k, className = '' }: { k: SourceKey; className?: string }) => (
  <a href={sources[k].url} rel="noopener" target="_blank" className={`link-underline text-[0.8125rem] text-stone-600 hover:text-forest-900 ${className}`}>
    Source: {sources[k].label}<span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const Arrow = () => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-3.5 w-3.5"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// Pin highlight when its card is hovered or focused: CSS only, no JavaScript.
const pinCss = places
  .map((p) => `.ke-places:has([data-place="${p.slug}"]:is(:hover,:focus-within)) [data-pin="${p.slug}"]`)
  .join(',') + '{--pin-on:1}';

function jsonLd() {
  const base = site.url;
  return [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: base },
        { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${base}/destinations` },
        { '@type': 'ListItem', position: 3, name: 'Kenya', item: `${base}/destinations/kenya` },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'TouristDestination', name: 'Kenya', description: DESC, url: `${base}/destinations/kenya`,
      image: `${base}${img.keMaraDawn.src}`,
      includesAttraction: places.map((p) => ({ '@type': 'TouristAttraction', name: p.name, description: p.line })),
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
}

export default function KenyaPage() {
  const sample = listings.filter((l) => l.market === 'kenya');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }} />
      <style>{pinCss}</style>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section aria-labelledby="ke-title" className="pt-[var(--header-h)]">
        <div className="wrap pb-7 pt-[clamp(1.5rem,5svh,3.5rem)] text-center md:pb-9">
          <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone-600">
            <ol className="inline-flex items-center gap-2">
              <li><Link href="/" className="link-underline hover:text-forest-900">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/destinations" className="link-underline hover:text-forest-900">Destinations</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-forest-900">Kenya</li>
            </ol>
          </nav>
          <WordReveal id="ke-title" text="*Kenya,* wide open" className="display mx-auto mt-4 max-w-[14ch] text-display-xl text-forest-900" />
          <p className="mx-auto mt-5 max-w-[46ch] text-lead text-stone-600">From the grass of the Maasai Mara to the dhows of Lamu: a country guide, with the seasons and the rules that matter before you fly.</p>
        </div>
        <div className="panel on-dark relative mx-3 h-[min(78svh,50rem)] min-h-[26rem] bg-forest-900 md:mx-[var(--gutter)]">
          <div className="absolute inset-0 -z-10 animate-hero-settle"><ArtDirected id="keMaraDawn" position="50% 62%" /></div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,30,27,0.6),transparent_45%)]" />
          <dl className="absolute inset-x-2 bottom-2 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[var(--radius-card)] bg-sand-100 p-4 text-forest-900 sm:grid-cols-3 md:inset-x-3 md:bottom-3 md:grid-cols-5 md:p-5">
            {facts.map((f) => (
              <div key={f.label} className="min-w-0">
                <dt className="text-[0.75rem] text-stone-600">{f.label}</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-semibold tracking-[-0.01em]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="relative z-30 -mb-14 mt-6"><SectionNav items={nav} /></div>

      {/* ── Intro ──────────────────────────────────────────── */}
      <section aria-labelledby="ke-intro" className="section pt-28">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <h2 id="ke-intro" data-reveal className="display text-display-lg text-forest-900 lg:col-span-7">Savannah in the morning, <em className="text-ochre-700">the reef</em> by the weekend.</h2>
          <div data-reveal style={{ ['--i' as string]: 1 }} className="space-y-5 text-lead text-charcoal-900 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <p>Kenya is where the safari began, and it still does it with unusual range: lions on the open grass of the Mara, elephants below Kilimanjaro, rare northern species in Samburu, rhino country on the Laikipia plateau.</p>
            <p className="text-stone-600">Then, an hour’s flight east, a different country altogether: the Swahili coast, its coral beaches and old trading towns. Most journeys combine the two.</p>
          </div>
        </div>
      </section>

      {/* ── Places + map ───────────────────────────────────── */}
      <section id="places" aria-labelledby="ke-places-title" className="ke-places section pt-0">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="ke-places-title" className="display text-display-md text-forest-900">Nine places <em className="text-ochre-700">to begin</em></h2>
            <p className="max-w-[40ch] text-stone-600">Full guides to each place are being written with local experts. Point at a place to find it on the map.</p>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="panel relative bg-sand-200/60 p-3 lg:sticky lg:top-[calc(var(--header-h)+4.5rem)]">
                <div className="mx-auto aspect-[400/460] max-h-[calc(100svh-var(--header-h)-7rem)] max-w-full"><KenyaMap places={places} /></div>
                <p className="px-2 pb-1 text-[0.75rem] text-stone-600">Locations approximate. Outline: Natural Earth.</p>
              </div>
            </div>
            <div className="space-y-14 lg:col-span-7">
              {regions.map((r) => (
                <div key={r.id}>
                  <div className="border-t border-forest-900/15 pt-5">
                    <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{r.name}</h3>
                    <p className="mt-1 text-stone-600">{r.line}</p>
                  </div>
                  <ul className="mt-6 grid gap-x-4 gap-y-8 sm:grid-cols-2">
                    {places.filter((p) => p.region === r.id).map((p) => {
                      const n = places.indexOf(p) + 1;
                      return (
                        <li key={p.slug} id={`place-${p.slug}`} data-place={p.slug} className="group scroll-mt-40">
                          <Link href={`/destinations/kenya/${p.slug}`} className="block">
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
      <section aria-labelledby="ke-coast" className="px-3 md:px-[var(--gutter)]">
        <div className="panel on-dark relative flex min-h-[min(80svh,46rem)] items-end bg-forest-900 text-ivory-50">
          <div className="absolute inset-0 -z-10"><Photo id="keLamuTown" sizes="100vw" position="50% 40%" /></div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(15,30,27,0.82)_0%,rgba(15,30,27,0.35)_45%,transparent_70%)]" />
          <div className="grid w-full gap-6 p-6 md:grid-cols-12 md:p-12">
            <h2 id="ke-coast" data-reveal className="display text-display-lg md:col-span-7">Finish where <em className="text-ochre-300">the dhows</em> still sail.</h2>
            <div data-reveal style={{ ['--i' as string]: 1 }} className="md:col-span-4 md:col-start-9 md:self-end">
              <p className="text-lead text-ivory-50">Lamu Old Town has been on UNESCO’s World Heritage List since 2001, one of the best-kept Swahili towns on the coast. Further south, Diani trades history for long, quiet sand.</p>
              <a href={sources.unescoLamu.url} rel="noopener" target="_blank" className="link-underline mt-3 inline-block text-[0.8125rem] text-ivory-50/85">Source: {sources.unescoLamu.label}<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
          </div>
        </div>
      </section>

      {/* ── When to go ─────────────────────────────────────── */}
      <section id="when" aria-labelledby="ke-when" className="section scroll-mt-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="ke-when" className="display text-display-md text-forest-900">When to <em className="text-ochre-700">go</em></h2>
            <ul className="flex flex-wrap gap-4 text-[0.875rem] text-forest-900" aria-label="Key">
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-ochre-200" />Dry season</li>
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-300" />Long rains</li>
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-200" />Short rains</li>
              <li className="inline-flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-forest-900" />Mara crossings likely</li>
            </ul>
          </div>
          <div className="mt-8"><MonthPicker months={months} /></div>
          <div className="mt-5 flex flex-col gap-1 text-[0.8125rem] text-stone-600 md:flex-row md:flex-wrap md:gap-x-6">
            <p>Seasons vary from year to year and between regions; the coast and the north keep their own patterns.</p>
            <Src k="kmd" />
            <Src k="migration" />
          </div>
        </div>
      </section>

      {/* ── Responsible travel ─────────────────────────────── */}
      <section aria-labelledby="ke-resp" className="section pt-0">
        <div className="wrap grid items-center gap-8 lg:grid-cols-12">
          <div className="panel relative aspect-[4/3] bg-forest-900 lg:col-span-6"><Photo id="keLewa" sizes="(min-width:1024px) 50vw, 100vw" /></div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-[0.9375rem] font-medium text-ochre-700">Travel well</p>
            <h2 id="ke-resp" className="display mt-2 text-display-md text-forest-900">Stay where the land <em>pays its owners</em></h2>
            <p className="mt-5 text-lead text-charcoal-900">Around the Maasai Mara, many camps sit in conservancies: wildlife areas, usually on Maasai-owned land, leased for conservation and tourism. Choosing one means part of what you pay goes to the families who keep that land open to wildlife.</p>
            <Src k="maraConservancies" className="mt-3 inline-block" />
            <p className="mt-5 text-stone-600">Our own measurable commitments are being agreed with our first partners. <Link href="/responsible-travel" className="link-underline text-forest-900">Read our approach</Link>.</p>
          </div>
        </div>
      </section>

      {/* ── Before you go ──────────────────────────────────── */}
      <section id="before" aria-labelledby="ke-before" className="section scroll-mt-24 bg-ivory-50">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="ke-before" className="display text-display-md text-forest-900">Before <em className="text-ochre-700">you go</em></h2>
            <p className="text-[0.875rem] text-stone-600">Checked against official sources on {CHECKED}. Rules change: always confirm before you travel.</p>
          </div>
          <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {practicals.map((p, i) => (
              <li key={p.title} data-reveal style={{ ['--i' as string]: i }} className={`flex flex-col rounded-[var(--radius-panel)] p-6 md:p-7 ${p.urgent ? 'bg-forest-900 text-ivory-50' : 'bg-sand-100 text-forest-900'}`}>
                {p.urgent && <span className="mb-4 inline-flex w-fit rounded-full bg-ochre-300 px-3 py-1 text-[0.75rem] font-semibold text-forest-950">New since October 2026</span>}
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.02em]">{p.title}</h3>
                <p className={`mt-3 flex-1 ${p.urgent ? 'text-ivory-50/90' : 'text-charcoal-900'}`}>{p.body}</p>
                <a href={sources[p.source].url} rel="noopener" target="_blank" className={`link-underline mt-5 inline-flex w-fit items-center gap-2 text-[0.875rem] font-medium ${p.urgent ? 'text-ivory-50' : 'text-forest-900'}`}>{sources[p.source].label}<Arrow /><span className="sr-only"> (opens in a new tab)</span></a>
              </li>
            ))}
            {sample.map((l) => (
              <li key={l.id} className="group relative overflow-hidden rounded-[var(--radius-panel)] bg-forest-900">
                <Link href={`/experiences/${l.category}/${l.id}`} className="flex h-full min-h-[18rem] flex-col justify-end">
                  <div className="absolute inset-0"><Photo id={l.image} sizes="(min-width:1024px) 33vw, 100vw" className="transition-transform duration-[1200ms] group-hover:scale-[1.05]" /></div>
                  <SampleBadge className="absolute left-3 top-3" />
                  <span className="relative m-2 rounded-[var(--radius-card)] bg-sand-100 p-4 text-forest-900">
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
      <section id="questions" aria-labelledby="ke-faq" className="section scroll-mt-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="ke-faq" className="display text-display-md text-forest-900">Kenya, <em className="text-ochre-700">answered</em></h2>
            <p className="mt-4 text-stone-600">Something we haven’t covered? <TalkButton topic="market:kenya" className="link-underline cursor-pointer text-forest-900">Ask us directly</TalkButton>.</p>
          </div>
          <div className="lg:col-span-8">
            {faqs.map((f) => (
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
      <section aria-labelledby="ke-begin" className="px-3 pb-3 md:px-[var(--gutter)]">
        <div className="panel on-dark relative flex min-h-[min(70svh,40rem)] flex-col items-center justify-center bg-forest-900 px-6 py-20 text-center text-ivory-50">
          <div className="absolute inset-0 -z-10"><Photo id="keSamburu" sizes="100vw" position="60% 50%" /></div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,rgba(15,30,27,0.72),rgba(15,30,27,0.35))]" />
          <h2 id="ke-begin" data-reveal className="display max-w-[16ch] text-[clamp(2.75rem,1rem+5vw,6.5rem)] leading-[0.95]">Plan Kenya with <em className="text-ochre-300">someone who knows it.</em></h2>
          <p data-reveal style={{ ['--i' as string]: 1 }} className="mt-6 max-w-[44ch] text-lead text-ivory-50">Tell us when you can travel and what you’d love to see. A person replies with ideas for the route, the season and where to stay.</p>
          <div data-reveal style={{ ['--i' as string]: 2 }} className="mt-8 flex flex-wrap justify-center gap-2.5">
            <ButtonLink href="/plan" variant="ochre">Plan your journey</ButtonLink>
            <TalkButton topic="market:kenya" className={`${btnBase} ${variants.light}`}>Talk to us</TalkButton>
          </div>
        </div>
      </section>

      {/* ── Sources ────────────────────────────────────────── */}
      <section aria-labelledby="ke-sources" className="wrap py-12">
        <h2 id="ke-sources" className="text-[0.9375rem] font-semibold text-forest-900">Sources for this guide</h2>
        <p className="mt-1 text-[0.8125rem] text-stone-600">Last checked {CHECKED}. Photographs are credited on our <Link href="/credits" className="link-underline text-forest-900">credits page</Link>.</p>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-[0.8125rem] sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(sources).map((s) => (
            <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="link-underline text-stone-600 hover:text-forest-900">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
          ))}
        </ul>
      </section>
    </>
  );
}
