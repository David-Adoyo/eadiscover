import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { supabasePublic } from '@/lib/supabase/public';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { redactContacts } from '@/lib/contactGuard';
import { findTrips } from '@/lib/trips';
import { CHECK_LABELS, KINDS, MARKETS, byCheck } from '@/lib/partner';
import { TripCard } from '@/components/listing/TripCard';
import { ButtonLink } from '@/components/ui/Button';
import { site } from '@/config/site';

export const revalidate = 300;

const label = (list: readonly (readonly [string, string])[], k: string) => list.find(([v]) => v === k)?.[1] ?? k;
const date = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));

/** A verified partner's public profile. Only verified, non-demo partners have one. */
const load = cache(async (slug: string) => {
  const db = supabasePublic();
  if (!db || !/^[a-z0-9-]{2,80}$/.test(slug)) return null;
  const { data: p } = await db.from('partners').select('id, name, slug, kind, market, base_place, bio, verified_at, founding_partner_until')
    .eq('slug', slug).eq('status', 'verified').eq('is_demo', false).is('deleted_at', null).maybeSingle();
  if (!p) return null;
  // Which checks passed is public; the documents themselves never are.
  const { data: checks } = await supabaseAdmin().from('partner_checks').select('check_type, status, decided_at').eq('partner_id', p.id).in('status', ['passed', 'waived']);
  const { data: reviews } = await db.from('reviews').select('rating').eq('partner_id', p.id).eq('status', 'published');
  return { p, checks: (checks ?? []).sort(byCheck), reviews: reviews ?? [] };
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await load((await params).slug);
  if (!d) return { title: 'Expert not found', robots: { index: false } };
  const where = [d.p.base_place, label(MARKETS, d.p.market)].filter(Boolean).join(', ');
  return {
    title: `${d.p.name} · Verified ${label(KINDS, d.p.kind).toLowerCase()}`,
    description: `${d.p.name}, ${label(KINDS, d.p.kind).toLowerCase()} in ${where}. Verified by East Africa Discover${d.p.verified_at ? ` on ${date(d.p.verified_at)}` : ''}. See their trips and enquire.`,
    alternates: { canonical: `/experts/${d.p.slug}` },
  };
}

export default async function Expert({ params }: { params: Promise<{ slug: string }> }) {
  const d = await load((await params).slug);
  if (!d) notFound();
  const { p, checks, reviews } = d;
  const trips = await findTrips({ partnerId: p.id, limit: 24 });
  const avg = reviews.length >= 3 ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : null;
  const where = [p.base_place, label(MARKETS, p.market)].filter(Boolean).join(', ');
  const ld = { '@context': 'https://schema.org', '@type': 'TravelAgency', name: p.name, url: `${site.url}/experts/${p.slug}`, areaServed: label(MARKETS, p.market), ...(p.base_place ? { address: { '@type': 'PostalAddress', addressLocality: p.base_place } } : {}), ...(avg != null ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: reviews.length, bestRating: 5 } } : {}) };
  return (
    <div className="pt-[var(--header-h)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="wrap pb-[clamp(4rem,10vw,8rem)] pt-[clamp(2rem,6svh,4rem)]">
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-stone-600"><Link href="/experts" className="link-underline">Local experts</Link> <span aria-hidden>/</span> <span aria-current="page">{p.name}</span></nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow text-ochre-700">{label(KINDS, p.kind)}</p>
            <h1 className="display title-cine mt-3 text-display-lg text-forest-900">{p.name}</h1>
            <p className="mt-3 text-[1.0625rem] text-stone-600">{where}</p>
            {p.bio && <p className="mt-6 max-w-[62ch] whitespace-pre-line text-[1.0625rem] leading-relaxed text-charcoal-900">{redactContacts(p.bio)}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {trips.length > 0 && <ButtonLink href="#trips" arrow>See their trips</ButtonLink>}
              <ButtonLink href={`/plan?partner=${p.slug}`} variant="secondary">Plan a trip with {p.name.split(' ')[0]}</ButtonLink>
            </div>
          </div>
          <aside aria-labelledby="ver-h" className="rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8 lg:col-span-5">
            <h2 id="ver-h" className="text-[1.125rem] font-semibold text-forest-900">Verified by East Africa Discover</h2>
            {p.verified_at && <p className="mt-1 text-[0.9375rem] text-stone-600">on {date(p.verified_at)}</p>}
            <ul className="mt-5 grid gap-2.5">{checks.map((c) => (
              <li key={c.check_type} className="flex items-start gap-2.5 text-[0.9375rem] text-charcoal-900">
                <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-ochre-700" fill="none"><path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{CHECK_LABELS[c.check_type] ?? c.check_type}{c.status === 'waived' ? ' (not required for this business)' : ''}</span>
              </li>
            ))}</ul>
            <p className="mt-5 text-[0.8125rem] text-stone-600">A person on our team checked each item. Documents stay private and are never shown. <Link href="/trust" className="link-underline">How verification works</Link></p>
            <p className="mt-4 border-t border-forest-900/10 pt-4 text-[0.9375rem] text-charcoal-900">{avg != null ? <>Rated <strong>{avg.toFixed(1)} out of 5</strong> from {reviews.length} reviews by travellers who completed a trip.</> : reviews.length ? `${reviews.length} review${reviews.length > 1 ? 's' : ''} so far, from completed trips. An average shows from three.` : 'No reviews yet. Reviews come only from travellers who complete a booked trip.'}</p>
          </aside>
        </div>
        <section id="trips" aria-labelledby="trips-h" className="mt-[clamp(3rem,8vw,6rem)] scroll-mt-28">
          <h2 id="trips-h" className="display text-display-sm text-forest-900">Trips by <em className="text-ochre-700">{p.name}</em></h2>
          {trips.length ? <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <li key={t.slug}><TripCard t={t} /></li>)}</ul>
            : <p className="mt-4 max-w-[60ch] text-charcoal-900">No trips are published yet. You can still ask for a tailor-made trip: our team will pass your plan to {p.name} and reply by email.</p>}
        </section>
      </div>
    </div>
  );
}
