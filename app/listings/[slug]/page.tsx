import { paymentsLive } from '@/lib/payments';
import type { Metadata } from 'next';
import { describeDetails } from '@/lib/listingDetails';
import { redactContacts } from '@/lib/contactGuard';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { getViewer } from '@/lib/auth';
import { Photo } from '@/components/ui/Photo';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { ButtonLink } from '@/components/ui/Button';
import { Pill, TestBadge, fmtDate } from '@/components/portal/ui';
import { categories } from '@/lib/data';
import { MARKETS } from '@/lib/partner';
import { money } from '@/lib/commerce/commission';
import { bookListing, enquireListing } from '../actions';
import { groupLabel, monthsLabel, type PriceTier, type RouteStop } from '@/lib/commerce/pricing';
import { placeByKey } from '@/lib/guides/placeIndex';
import { PriceHint } from '@/components/listing/PriceHint';
import Image from 'next/image';
import { asPhotos, photoUrl } from '@/lib/listingPhotos';
import { getRates } from '@/lib/fx';
import { JsonLd, abs, breadcrumbLd } from '@/lib/seo';
import { SaveButton } from '@/components/ui/SaveButton';
import { TripCard } from '@/components/listing/TripCard';
import { findTrips } from '@/lib/trips';
import { Converted, CurrencyPicker, FxNote, FxRates } from '@/components/fx/Fx';

const days = (s: RouteStop) => (s.d2 ? `Days ${s.d1}–${s.d2}` : `Day ${s.d1}`);

async function load(slug: string) {
  const sb = await supabaseServer();
  const { data } = await sb.from('listings').select('id, slug, title, summary, body, market, product_type, category_slug, destination_slug, duration_label, booking_mode, from_price_minor, pass_through_minor, pass_through_note, currency, price_includes, price_excludes, departure_point, duration_days, itinerary, price_tiers, places, photos, cancellation_policy, capacity, is_demo, partners!inner(name, kind, base_place, bio, verified_at, status, slug)').eq('slug', slug).eq('status', 'published').is('deleted_at', null).maybeSingle();
  if (!data) return data;
  // details arrives with migration 20261229000200; until then this read fails quietly and nothing is shown.
  const { data: extra } = await sb.from('listings').select('details').eq('id', data.id).maybeSingle();
  const details = ((extra as { details?: unknown } | null)?.details ?? null) as Record<string, string | number | string[]> | null;
  // Defence in depth: anything saved before the contact filter existed is shown without contact details.
  const clean = { ...data } as typeof data & Record<string, unknown>;
  for (const k of ['title', 'summary', 'body', 'price_includes', 'price_excludes', 'cancellation_policy', 'departure_point', 'pass_through_note', 'duration_label'] as const)
    if (typeof clean[k] === 'string') (clean as Record<string, unknown>)[k] = redactContacts(clean[k] as string);
  const p = clean.partners as unknown as { bio?: string | null } | null;
  if (p?.bio) (clean as Record<string, unknown>).partners = { ...p, bio: redactContacts(p.bio) };
  const safeDetails = details ? Object.fromEntries(Object.entries(details).map(([k, v]) => [k, typeof v === 'string' ? redactContacts(v) : Array.isArray(v) ? v.map((x) => redactContacts(String(x))) : v])) : null;
  return { ...(clean as typeof data), details: safeDetails };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = await load((await params).slug);
  if (!l) return { title: 'Listing' };
  const live = !l.is_demo && (l.partners as unknown as { status: string }).status === 'verified';
  const cover = asPhotos(l.photos)[0];
  const desc = (l.summary ?? '').slice(0, 300);
  return {
    title: l.title, description: desc || undefined, alternates: { canonical: `/listings/${l.slug}` },
    ...(live ? {} : { robots: { index: false, follow: true } }),
    openGraph: { title: l.title, description: desc || undefined, url: `/listings/${l.slug}`, ...(cover ? { images: [{ url: photoUrl(cover.path), alt: cover.alt || l.title }] } : {}) },
  };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await load(slug);
  if (!l) notFound();
  const p = l.partners as unknown as { name: string; slug: string | null; kind: string; base_place: string | null; bio: string | null; verified_at: string | null };
  const v = await getViewer();
  const sb = await supabaseServer();
  // Published reviews only; each comes from a completed booking (checked in the database).
  const { data: reviews } = await sb.from('reviews').select('id, rating, title, body, display_name, published_at, partner_reply').eq('listing_id', l.id).eq('status', 'published').order('published_at', { ascending: false }).limit(20);
  const rv = reviews ?? [];
  const avg = rv.length >= 3 ? rv.reduce((a, r) => a + r.rating, 0) / rv.length : null;
  const { data: dates } = await sb.from('availability').select('id, start_date, seats, price_minor').eq('listing_id', l.id).gte('start_date', new Date().toISOString().slice(0, 10)).gt('seats', 0).order('start_date').limit(30);
  const cat = categories.find((c) => c.slug === l.category_slug) ?? categories[0]!;
  // Real inventory only: same country and type, other trips, newest verified first.
  const similar = l.is_demo ? [] : (await findTrips({ market: l.market, type: l.product_type, limit: 7 })).filter((t) => t.slug !== l.slug).slice(0, 3);
  const market = MARKETS.find(([k]) => k === l.market)?.[1];
  const rates = await getRates();
  const route = (l.itinerary ?? []) as RouteStop[];
  const photos = asPhotos(l.photos);
  const cover = photos[0];
  const side = photos.slice(1, 3);
  // Until a live payment provider is connected, every trip is enquiry-led: no checkout is offered.
  const mode = paymentsLive() ? l.booking_mode : 'enquire';
  const tiers = (l.price_tiers ?? []) as PriceTier[];
  const groups = [...new Map(tiers.map((t) => [`${t.min}-${t.max}`, { min: t.min, max: t.max }])).values()].sort((a, b) => a.min - b.min);
  const seasons = [...new Map(tiers.map((t) => [`${t.label}|${t.months.join(',')}`, { label: t.label, months: t.months }])).values()];
  const cell = (se: { label: string; months: number[] }, g: { min: number; max: number | null }) => tiers.find((t) => t.label === se.label && t.months.join(',') === se.months.join(',') && t.min === g.min && t.max === g.max);
  const dateMap = Object.fromEntries((dates ?? []).map((d) => [d.id, d.start_date]));
  const signIn = `/sign-in?next=${encodeURIComponent(`/listings/${slug}`)}`;
  const live = !l.is_demo && (l.partners as unknown as { status: string }).status === 'verified';
  const trip = live ? {
    '@context': 'https://schema.org', '@type': 'TouristTrip', name: l.title, description: l.summary ?? undefined, url: abs(`/listings/${l.slug}`),
    ...(cover ? { image: [photoUrl(cover.path)] } : {}),
    provider: { '@type': 'Organization', name: p.name },
    itinerary: { '@type': 'ItemList', itemListElement: route.map((r, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristDestination', name: placeByKey(r.place)?.name ?? r.name } })) },
    ...(l.from_price_minor ? { offers: { '@type': 'Offer', price: (l.from_price_minor / 100).toFixed(2), priceCurrency: l.currency, availability: 'https://schema.org/InStock', url: abs(`/listings/${l.slug}`), offeredBy: { '@type': 'Organization', name: p.name } } } : {}),
  } : null;
  return (
    <div className="pt-[var(--header-h)]">
      {trip && <JsonLd data={trip} />}
      <JsonLd data={breadcrumbLd([{ label: 'Home', href: '/' }, { label: 'Experiences', href: '/experiences' }, { label: l.title }])} />
      <FxRates rates={rates} />
      <div className="wrap pb-20 pt-6">
        {/* Cover, with up to two more photos beside it on wide screens; the rest scroll below. */}
        <div className={`grid gap-3 ${side.length ? 'lg:grid-cols-[2fr_1fr]' : ''}`}>
          <div className="relative aspect-[16/7] overflow-hidden rounded-[var(--radius-panel)] max-md:aspect-[4/3] lg:aspect-auto lg:h-[min(36rem,60svh)]">
            {cover ? (
              <Image src={photoUrl(cover.path)} alt={cover.alt || l.title} fill priority sizes={side.length ? '(min-width: 1024px) 64vw, 94vw' : '(min-width: 1440px) 1344px, 94vw'} quality={75} className="object-cover" />
            ) : (
              <>
                <Photo id={placeByKey(route.find((r) => r.place)?.place ?? l.destination_slug)?.image ?? cat.image} sizes="(min-width: 1440px) 1344px, 94vw" priority alt="" />
                <span className="absolute bottom-3 left-3 on-dark rounded-full bg-forest-950/70 px-3 py-1 text-[0.75rem] text-ivory-50">Illustrative photo</span>
              </>
            )}
          </div>
          {side.length > 0 && (
            <div className="hidden gap-3 lg:grid" style={{ gridTemplateRows: `repeat(${side.length}, minmax(0, 1fr))` }}>
              {side.map((ph) => (
                <a key={ph.path} href={photoUrl(ph.path)} target="_blank" rel="noopener" className="group relative block overflow-hidden rounded-[var(--radius-panel)] bg-sand-200">
                  <Image src={photoUrl(ph.path)} alt={ph.alt || `Photo from ${l.title}`} fill sizes="32vw" quality={70} className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="sr-only"> (opens full size in a new tab)</span>
                </a>
              ))}
            </div>
          )}
        </div>
        {photos.length > 1 && (
          <section aria-label={`Photos from ${p.name}`} className="mt-3">
            {photos.length > 1 + side.length && (
              <ul className="snap-row gap-3 [grid-auto-columns:minmax(15rem,22rem)]" tabIndex={0} aria-label="Photo gallery (scrolls sideways)">
                {photos.slice(1).map((ph, i) => (
                  <li key={ph.path} className={`snap-start ${i < side.length ? 'lg:hidden' : ''}`}>
                    <a href={photoUrl(ph.path)} target="_blank" rel="noopener" className="relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand-200">
                      <Image src={photoUrl(ph.path)} alt={ph.alt || `Photo from ${l.title}`} fill sizes="22rem" quality={70} className="object-cover transition-transform duration-700 hover:scale-[1.04]" />
                      <span className="sr-only"> (opens full size in a new tab)</span>
                    </a>
                    {ph.alt && <p className="mt-1.5 text-[0.8125rem] text-stone-600">{ph.alt}</p>}
                  </li>
                ))}
              </ul>
            )}
            {photos.length <= 1 + side.length && (
              <ul className="snap-row gap-3 [grid-auto-columns:minmax(15rem,22rem)] lg:hidden" tabIndex={0} aria-label="Photo gallery (scrolls sideways)">
                {side.map((ph) => (
                  <li key={ph.path} className="snap-start">
                    <a href={photoUrl(ph.path)} target="_blank" rel="noopener" className="relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand-200">
                      <Image src={photoUrl(ph.path)} alt={ph.alt || `Photo from ${l.title}`} fill sizes="22rem" quality={70} className="object-cover" />
                      <span className="sr-only"> (opens full size in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[0.8125rem] text-stone-600">Photos by {p.name}.</p>
          </section>
        )}
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_26rem]">
          <article className="min-w-0">
            <p className="text-[0.9375rem] font-medium text-ochre-700">{cat.name} · {market}{l.duration_label ? ` · ${l.duration_label}` : ''}</p>
            <div className="mt-2 flex items-start justify-between gap-4">
              <h1 className="display text-display-md text-forest-900">{l.title}</h1>
              <SaveButton id={`trip:${l.slug}::${l.title}`} label={l.title} tone="dark" className="mt-1 shrink-0" />
            </div>
            {route.length > 0 && (
              <ol aria-label="Route" className="mt-5 flex flex-wrap items-center gap-x-1 gap-y-2 text-[0.875rem]">
                {route.map((r, i) => { const pl = placeByKey(r.place); return (
                  <li key={i} className="flex items-center gap-1">
                    {i > 0 && <span aria-hidden className="px-1 text-stone-600">→</span>}
                    <span className="rounded-full bg-sand-100 px-3 py-1 text-forest-900">{pl?.name ?? r.name}</span>
                  </li>); })}
              </ol>
            )}
            {(l.departure_point || l.duration_days) && <p className="mt-3 text-[0.9375rem] text-stone-600">{[l.duration_days && `${l.duration_days} day${l.duration_days === 1 ? '' : 's'}`, l.departure_point && `starts from ${l.departure_point}`].filter(Boolean).join(' · ')}</p>}
            {l.summary && <p className="mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-charcoal-900">{l.summary}</p>}
            {l.body && <div className="mt-6 max-w-2xl whitespace-pre-line text-[1.0625rem] leading-relaxed text-charcoal-900">{l.body}</div>}
            {route.length > 0 && (
              <section aria-labelledby="it" className="mt-12">
                <h2 id="it" className="display text-[clamp(1.75rem,3vw,2.25rem)] text-forest-900">Day by <em className="text-ochre-700">day</em></h2>
                <ol className="mt-6 grid gap-0">
                  {route.map((r, i) => { const pl = placeByKey(r.place); return (
                    <li key={i} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-8 last:pb-0">
                      <span aria-hidden className="relative z-[1] mt-0.5 grid h-10 w-10 place-items-center rounded-full bg-forest-900 text-[0.875rem] font-semibold text-ivory-50">{i + 1}</span>
                      {i < route.length - 1 && <span aria-hidden className="absolute left-5 top-10 bottom-0 w-px bg-forest-900/20" />}
                      <div className="min-w-0">
                        <p className="text-[0.8125rem] font-medium text-ochre-700">{days(r)} · {pl ? <Link href={`/destinations/${pl.key}`} className="link-underline">{pl.name}</Link> : r.name}{pl && r.name ? ` · ${r.name}` : ''}</p>
                        {r.title && <h3 className="mt-1 text-[1.1875rem] font-semibold leading-snug text-forest-900">{r.title}</h3>}
                        {r.body && <p className="mt-2 max-w-2xl whitespace-pre-line text-charcoal-900">{r.body}</p>}
                        {(r.stay || r.meals) && <p className="mt-2 text-[0.875rem] text-stone-600">{[r.stay && `Stay: ${r.stay}`, r.meals && `Meals: ${r.meals}`].filter(Boolean).join(' · ')}</p>}
                      </div>
                    </li>); })}
                </ol>
              </section>
            )}
            {tiers.length > 0 && (
              <section aria-labelledby="pr" className="mt-12">
                <h2 id="pr" className="display text-[clamp(1.75rem,3vw,2.25rem)] text-forest-900">Prices per <em className="text-ochre-700">person</em></h2>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[0.9375rem] text-stone-600">Set by {p.name}, in {l.currency}. Prices include park fees, permits and taxes, which go to the authorities.</p>
                  {rates && <CurrencyPicker id="fxt" />}
                </div>
                <div role="region" aria-label="Prices by season and group size (scrolls sideways)" tabIndex={0} className="relative mt-5 overflow-x-auto rounded-[var(--radius-card)] bg-sand-100">
                  <table className="w-full min-w-[30rem] border-collapse text-left text-[0.9375rem]">
                    <thead><tr className="border-b border-forest-900/15"><th scope="col" className="p-3 font-semibold text-forest-900">Season</th>{groups.map((g) => <th key={`${g.min}-${g.max}`} scope="col" className="p-3 text-right font-semibold text-forest-900">{groupLabel(g)}</th>)}</tr></thead>
                    <tbody>
                      {seasons.map((se) => (
                        <tr key={`${se.label}${se.months.join()}`} className="border-b border-forest-900/10 last:border-0">
                          <th scope="row" className="p-3 font-normal"><span className="block font-medium text-forest-900">{se.label}</span><span className="text-[0.8125rem] text-stone-600">{monthsLabel(se.months)}</span></th>
                          {groups.map((g) => { const c = cell(se, g); return <td key={`${g.min}-${g.max}`} className="p-3 text-right tabular-nums text-charcoal-900">{c ? <>{money(c.price, l.currency)}<Converted minor={c.price} currency={l.currency} className="block text-[0.8125rem] text-stone-600" /></> : <span className="text-stone-600">–</span>}</td>; })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <FxNote rates={rates} payCurrency={l.currency} className="mt-2" />
              </section>
            )}
            {(() => { const rows = describeDetails(l.details, l.product_type ?? ''); return rows.length ? (
              <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">Good to know</h2>
              <dl className="mt-4 grid max-w-2xl gap-x-8 gap-y-4 sm:grid-cols-2">{rows.map((r) => <div key={r.label}><dt className="text-[0.8125rem] font-medium text-stone-600">{r.label}</dt><dd className="mt-1 whitespace-pre-line text-[0.9375rem] text-charcoal-900">{r.value}</dd></div>)}</dl>
              <p className="mt-3 text-[0.8125rem] text-stone-600">Provided by the partner. Ask them through the enquiry form if anything matters for your trip.</p></>
            ) : null; })()}
            {(() => { const rows = describeDetails(l.details, l.product_type ?? '', 'responsible'); return rows.length ? (
              <section aria-labelledby="rt"><h2 id="rt" className="mt-10 text-[1.375rem] font-semibold text-forest-900">Responsible travel</h2>
              <dl className="mt-4 grid max-w-2xl gap-x-8 gap-y-4 sm:grid-cols-2">{rows.map((r) => <div key={r.label}><dt className="text-[0.8125rem] font-medium text-stone-600">{r.label}</dt><dd className="mt-1 whitespace-pre-line text-[0.9375rem] text-charcoal-900">{r.value}</dd></div>)}</dl>
              <p className="mt-3 text-[0.8125rem] text-stone-600">In {p.name}’s own words. We haven’t independently certified these practices. <Link href="/responsible-travel" className="link-underline text-forest-900">Our responsible-travel standard</Link></p></section>
            ) : null; })()}
            {l.price_includes && <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">What’s included</h2><p className="mt-3 max-w-2xl whitespace-pre-line text-charcoal-900">{l.price_includes}</p></>}
            {l.price_excludes && <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">Not included</h2><p className="mt-3 max-w-2xl whitespace-pre-line text-charcoal-900">{l.price_excludes}</p></>}
            {l.cancellation_policy && <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">Cancellation</h2><p className="mt-3 max-w-2xl whitespace-pre-line text-charcoal-900">{l.cancellation_policy}</p></>}
            {rv.length > 0 && (
              <section aria-labelledby="rev" className="mt-10">
                <h2 id="rev" className="text-[1.375rem] font-semibold text-forest-900">Reviews from travellers{avg != null && <span className="ml-3 text-[1rem] font-normal text-stone-600">{avg.toFixed(1)} out of 5 from {rv.length}</span>}</h2>
                <p className="mt-1 text-[0.8125rem] text-stone-600">Only travellers with a completed booking can review. We check each review before it appears and don’t edit what travellers say.</p>
                <ul className="mt-4 grid max-w-2xl gap-4">{rv.map((r) => (
                  <li key={r.id} className="rounded-[var(--radius-card)] bg-sand-100 p-5">
                    <p className="text-[0.875rem] font-semibold text-forest-900"><span className="sr-only">Rated {r.rating} out of 5. </span><span aria-hidden>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>{r.title ? ` · ${r.title}` : ''}</p>
                    <p className="mt-2 whitespace-pre-line text-[0.9375rem] text-charcoal-900">{redactContacts(r.body)}</p>
                    <p className="mt-2 text-[0.8125rem] text-stone-600">{r.display_name}{r.published_at ? ` · ${fmtDate(r.published_at)}` : ''}</p>
                    {r.partner_reply && <p className="mt-3 border-l-2 border-ochre-700/40 pl-3 text-[0.875rem] text-charcoal-900"><span className="font-semibold">Reply from {p.name}:</span> {redactContacts(r.partner_reply)}</p>}
                  </li>
                ))}</ul>
              </section>
            )}
            <section className="mt-10 rounded-[var(--radius-panel)] bg-sand-100 p-6">
              <p className="flex items-center gap-3 text-[0.8125rem] font-semibold text-stone-600">Your host <Pill s="verified" /></p>
              <h2 className="mt-2 text-[1.375rem] font-semibold text-forest-900">{p.name}</h2>
              <p className="text-[0.875rem] text-stone-600">{p.base_place ?? market} · verified {fmtDate(p.verified_at)}</p>
              {p.bio && <p className="mt-3 whitespace-pre-line text-charcoal-900">{redactContacts(p.bio)}</p>}
              {p.slug && <Link href={`/experts/${p.slug}`} className="link-underline mt-4 inline-block font-medium text-forest-900">See {p.name}’s profile, checks and other trips</Link>}
            </section>
          </article>
          <aside id="book" className="scroll-mt-[calc(var(--header-h)+1rem)] lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
            <div className="rounded-[var(--radius-panel)] bg-sand-100 p-6">
              {l.from_price_minor != null && (
                <>
                  <p className="text-[0.875rem] text-stone-600">From, per person</p>
                  <p className="text-[2rem] font-semibold tabular-nums text-forest-900">{money(l.from_price_minor, l.currency)}</p>
                  <Converted minor={l.from_price_minor} currency={l.currency} className="block text-[1rem] tabular-nums text-charcoal-900" />
                  {rates && <CurrencyPicker id="fxa" className="mt-3" />}
                  {l.pass_through_minor > 0 && <p className="mt-1 text-[0.875rem] text-stone-600">Includes {money(l.pass_through_minor, l.currency)} of park fees, permits and taxes{l.pass_through_note ? ` (${l.pass_through_note})` : ''}, paid on to the authorities.</p>}
                </>
              )}
              {!v ? (
                <div className="mt-5 grid gap-3"><ButtonLink href={signIn} arrow>{mode === 'enquire' ? 'Sign in to enquire' : 'Sign in to book'}</ButtonLink><p className="text-[0.8125rem] text-stone-600">We’ll email you a sign-in link. No password needed.</p></div>
              ) : mode === 'enquire' ? (
                <div className="mt-5"><ActionForm action={enquireListing} submit="Send enquiry" resetOnOk>
                  <input type="hidden" name="slug" value={slug} />
                  <div><label htmlFor="en" className={labelCls}>Your name</label><input id="en" name="name" defaultValue={v.displayName ?? ''} className={fieldCls} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="emo" className={labelCls}>Month</label><select id="emo" name="month" className={fieldCls}><option value="">Flexible</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2026, i, 1).toLocaleString('en-GB', { month: 'long' })}</option>)}</select></div>
                    <div><label htmlFor="etr" className={labelCls}>Travellers</label><input id="etr" name="travellers" type="number" min={1} max={100} defaultValue={2} className={fieldCls} /></div>
                  </div>
                  <div><label htmlFor="emsg" className={labelCls}>Your plans</label><textarea id="emsg" name="message" required minLength={20} rows={4} className={`${fieldCls} py-3`} /></div>
                </ActionForm></div>
              ) : (
                <div className="mt-5"><ActionForm action={bookListing} submit={mode === 'instant' ? 'Reserve and pay' : 'Send booking request'}>
                  <input type="hidden" name="slug" value={slug} /><input type="hidden" name="listing_id" value={l.id} />
                  {dates?.length ? (
                    <div><label htmlFor="bd" className={labelCls}>Date</label><select id="bd" name="availability_id" required={mode === 'instant'} className={fieldCls}>
                      {mode !== 'instant' && <option value="">Another date (add it in your message)</option>}
                      {dates.map((d) => <option key={d.id} value={d.id}>{fmtDate(d.start_date)} · {d.seats} left{d.price_minor != null ? ` · ${money(d.price_minor, l.currency)}` : ''}</option>)}</select></div>
                  ) : mode === 'instant' ? <p className="text-charcoal-900">No open dates right now.</p> : (
                    <div><label htmlFor="bsd" className={labelCls}>Preferred start date</label><input id="bsd" name="start_date" type="date" required={tiers.length > 0} min={new Date().toISOString().slice(0, 10)} className={fieldCls} /></div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="bt" className={labelCls}>Travellers</label><input id="bt" name="travellers" type="number" min={1} max={l.capacity ?? 100} defaultValue={2} required className={fieldCls} /></div>
                    <div><label htmlFor="bn" className={labelCls}>Lead traveller</label><input id="bn" name="name" required defaultValue={v.displayName ?? ''} className={fieldCls} /></div>
                  </div>
                  <div><label htmlFor="bm" className={labelCls}>Message (optional)</label><textarea id="bm" name="message" rows={3} maxLength={4000} className={`${fieldCls} py-3`} /></div>
                  {tiers.length > 0 && <PriceHint tiers={tiers} currency={l.currency} dates={dateMap} />}
                  <p className="text-[0.8125rem] text-stone-600">{mode === 'instant' ? 'Places are held for 30 minutes while you pay.' : 'The partner replies within 48 hours. You pay only once they accept.'}</p>
                </ActionForm></div>
              )}
              <FxNote rates={rates} payCurrency={l.currency} className="mt-4" />
              {paymentsLive() ? <div className="mt-4"><TestBadge /></div> : <p className="mt-4 text-[0.8125rem] text-stone-600">Online payment isn’t open yet. Enquire and the partner confirms dates, price and how to pay. Nothing is booked until you both agree.</p>}
            </div>
            <p className="mt-3 text-[0.8125rem] text-stone-600">Questions first? <Link href="/contact" className="link-underline text-forest-900">Talk to us</Link></p>
            <p className="mt-2 text-[0.8125rem] text-stone-600">Want it changed?{' '}
              <Link href={`/plan?${new URLSearchParams({ ...(p.slug ? { partner: p.slug } : {}), market: l.market })}`} className="link-underline text-forest-900">Request a personalised itinerary</Link></p>
          </aside>
        </div>
        {similar.length > 0 && (
          <section aria-labelledby="similar" className="mt-16 border-t border-forest-900/10 pt-10">
            <h2 id="similar" className="text-[1.375rem] font-semibold text-forest-900">Compare similar trips</h2>
            <p className="mt-2 text-[0.9375rem] text-stone-600">Other verified partners running {cat.name.toLowerCase()} trips in {market}.</p>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{similar.map((t) => <li key={t.slug}><TripCard t={t} /></li>)}</ul>
          </section>
        )}
      </div>
      {/* Phones: the booking panel sits below the trip, so keep the price and a shortcut in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-forest-900/10 bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-[0.875rem] text-stone-600">{l.from_price_minor != null ? <>From <strong className="text-[1.0625rem] tabular-nums text-forest-900">{money(l.from_price_minor, l.currency)}</strong> pp <Converted minor={l.from_price_minor} currency={l.currency} className="whitespace-nowrap" prefix="(≈ " suffix=")" /></> : l.title}</p>
          <a href="#book" className="press inline-flex min-h-11 shrink-0 items-center rounded-full bg-forest-900 px-5 text-[0.9375rem] font-medium text-ivory-50">{mode === 'enquire' ? 'Enquire' : 'Book'}</a>
        </div>
      </div>
      <div aria-hidden className="h-20 lg:hidden" />
    </div>
  );
}
