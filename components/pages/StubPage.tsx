import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { Badge, SampleBadge, Verification } from '@/components/ui/Badge';
import { SaveButton } from '@/components/ui/SaveButton';
import { Emph } from '@/components/ui/WordReveal';
import { InterestForm } from '@/components/forms/InterestForm';
import { ExploreMarkets } from '@/components/home/ExploreMarkets';
import { ExperienceMosaic } from '@/components/home/ExperienceMosaic';
import { categoryBySlug, listings, marketBySlug } from '@/lib/data';
import type { Stub } from '@/lib/stubs';

const promises = [
  ['Labels you can trust', 'Samples, drafts and previews are always marked. Nothing is dressed up as real.'],
  ['Verification, precisely', 'We say exactly what was checked and when, and only when a record exists.'],
  ['No invented numbers', 'No fabricated reviews, ratings or traveller counts. Reviews will come only from completed trips.'],
  ['Enquiries first', 'Online booking and payments are not live yet. Every plan starts as a conversation with a person.'],
];

export function StubPage({ stub }: { stub: Stub }) {
  const market = stub.market ? marketBySlug(stub.market) : null;
  const catListings = stub.listingCategory ? listings.filter((l) => l.category === stub.listingCategory) : [];
  return (
    <>
      <section className="on-dark relative isolate flex min-h-[68svh] items-end overflow-hidden text-ivory-50">
        <div className="absolute inset-0 -z-10 animate-hero-settle bg-forest-900"><Photo id={stub.image} sizes="100vw" priority position={stub.imagePosition} /></div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/80 via-forest-950/30 to-forest-950/25" />
        <div className="wrap pb-14 pt-32 md:pb-20">
          <p className="eyebrow flex items-center gap-3 text-ivory-50/90"><span className="h-px w-8 bg-ochre-500" aria-hidden />{stub.eyebrow}</p>
          <h1 className="display mt-5 max-w-[18ch] text-display-lg font-light"><Emph text={stub.title} /></h1>
          {stub.sampleNote && <SampleBadge className="mt-6" />}
        </div>
      </section>

      <section className="section pt-16 md:pt-24">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-lead text-charcoal-900">{stub.intro}</p>
            {stub.coming.length > 0 && (
              <>
                <h2 className="eyebrow mt-10 text-ochre-700">{market ? 'Top destinations' : 'What you’ll find here'}</h2>
                <ul className="mt-4 border-t border-forest-900/12">
                  {stub.coming.map((c) => {
                    const d = market?.topDestinations.find((x) => x.name === c);
                    return (
                      <li key={c} className="border-b border-forest-900/12">
                        {d ? (
                          <Link href={`${market!.href}/${d.slug}`} className="group flex min-h-14 items-center justify-between py-3"><span className="display text-[1.5rem] text-forest-900">{c}</span><span className="text-[0.8125rem] text-stone-600 group-hover:text-forest-900">Guide coming →</span></Link>
                        ) : <p className="flex min-h-14 items-center py-3 text-forest-900">{c}</p>}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {stub.sampleNote && (
              <p className="mt-8 flex items-center gap-3 text-[0.875rem]"><span className="text-stone-600">Provider</span> Sample operator <Verification state="pending" /></p>
            )}
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <div className="rounded-[4px] bg-sand-100 p-7 md:p-9">
              <Badge tone="outline">Stage {stub.stage} · in progress</Badge>
              <p className="display mt-5 text-display-sm text-forest-900">{stub.form.kind === 'enquiry' ? <>Tell us <em>more</em></> : <>Be the <em>first to know</em></>}</p>
              <div className="mt-6"><InterestForm kind={stub.form.kind ?? 'interest'} topic={stub.form.topic} cta={stub.form.cta} withName={stub.form.withName} withMessage={stub.form.withMessage} consentLabel={stub.form.kind === 'enquiry' ? 'Reply to me by email about this. I can ask you to delete my details at any time.' : undefined} /></div>
            </div>
            <p className="mt-6 text-[0.875rem] text-stone-600">Meanwhile: <Link href="/" className="link-underline text-forest-900">home</Link> · <Link href="/destinations" className="link-underline text-forest-900">destinations</Link> · <Link href="/experiences" className="link-underline text-forest-900">experiences</Link></p>
          </div>
        </div>
      </section>

      {stub.extra === 'promises' && (
        <section className="section pt-0"><ol className="wrap grid gap-10 sm:grid-cols-2 lg:grid-cols-4">{promises.map(([t, d], i) => (<li key={t} className="border-t border-forest-900/15 pt-5"><span className="text-[0.75rem] font-semibold tracking-[0.14em] text-ochre-700">0{i + 1}</span><h2 className="mt-2 text-[1.125rem] font-semibold text-forest-900">{t}</h2><p className="mt-2 text-stone-600">{d}</p></li>))}</ol></section>
      )}
      {stub.extra === 'markets' && <ExploreMarkets />}
      {stub.extra === 'categories' && <ExperienceMosaic />}
      {stub.extra === 'listings' && catListings.length > 0 && (
        <section className="section bg-sand-100">
          <div className="wrap">
            <h2 className="display text-display-md text-forest-900">Sample <em>{categoryBySlug(stub.listingCategory!)?.name.toLowerCase()}</em> listings</h2>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {catListings.map((l) => (
                <li key={l.id} className="group relative">
                  <Link href={`/experiences/${l.category}/${l.id}`} className="block">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[4px]"><Photo id={l.image} sizes="(min-width:1024px) 31vw, 50vw" className="transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.04]" /><SampleBadge className="absolute left-3 top-3" /></div>
                    <p className="mt-4 text-[0.8125rem] text-stone-600">{l.place} · {l.duration}</p>
                    <h3 className="display mt-1 text-[1.625rem] leading-tight text-forest-900">{l.title}</h3>
                  </Link>
                  <SaveButton id={l.id} label={l.title} className="absolute right-3 top-3" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
