import type { Metadata } from 'next';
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

async function load(slug: string) {
  const sb = await supabaseServer();
  const { data } = await sb.from('listings').select('id, slug, title, summary, body, market, category_slug, destination_slug, duration_label, booking_mode, from_price_minor, pass_through_minor, pass_through_note, currency, price_includes, cancellation_policy, capacity, partners!inner(name, kind, base_place, bio, verified_at, status)').eq('slug', slug).eq('status', 'published').is('deleted_at', null).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = await load((await params).slug);
  return l ? { title: l.title, description: l.summary ?? undefined } : { title: 'Listing' };
}

export default async function ListingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await load(slug);
  if (!l) notFound();
  const p = l.partners as unknown as { name: string; kind: string; base_place: string | null; bio: string | null; verified_at: string | null };
  const v = await getViewer();
  const sb = await supabaseServer();
  const { data: dates } = await sb.from('availability').select('id, start_date, seats, price_minor').eq('listing_id', l.id).gte('start_date', new Date().toISOString().slice(0, 10)).gt('seats', 0).order('start_date').limit(30);
  const cat = categories.find((c) => c.slug === l.category_slug) ?? categories[0]!;
  const market = MARKETS.find(([k]) => k === l.market)?.[1];
  const signIn = `/sign-in?next=${encodeURIComponent(`/listings/${slug}`)}`;
  return (
    <div className="pt-[var(--header-h)]">
      <div className="wrap pb-20 pt-6">
        <div className="relative aspect-[16/7] overflow-hidden rounded-[var(--radius-panel)] max-md:aspect-[4/3]">
          <Photo id={cat.image} sizes="(min-width: 1440px) 1344px, 94vw" priority alt="" />
          <span className="absolute bottom-3 left-3 rounded-full bg-forest-950/70 px-3 py-1 text-[0.75rem] text-ivory-50">Illustrative photo</span>
        </div>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_26rem]">
          <article>
            <p className="text-[0.9375rem] font-medium text-ochre-700">{cat.name} · {market}{l.duration_label ? ` · ${l.duration_label}` : ''}</p>
            <h1 className="display mt-2 text-display-md text-forest-900">{l.title}</h1>
            {l.summary && <p className="mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-charcoal-900">{l.summary}</p>}
            {l.body && <div className="mt-6 max-w-2xl whitespace-pre-line text-[1.0625rem] leading-relaxed text-charcoal-900">{l.body}</div>}
            {l.price_includes && <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">What’s included</h2><p className="mt-3 max-w-2xl whitespace-pre-line text-charcoal-900">{l.price_includes}</p></>}
            {l.cancellation_policy && <><h2 className="mt-10 text-[1.375rem] font-semibold text-forest-900">Cancellation</h2><p className="mt-3 max-w-2xl whitespace-pre-line text-charcoal-900">{l.cancellation_policy}</p></>}
            <section className="mt-10 rounded-[var(--radius-panel)] bg-sand-100 p-6">
              <p className="flex items-center gap-3 text-[0.8125rem] font-semibold text-stone-600">Your host <Pill s="verified" /></p>
              <h2 className="mt-2 text-[1.375rem] font-semibold text-forest-900">{p.name}</h2>
              <p className="text-[0.875rem] text-stone-600">{p.base_place ?? market} · verified {fmtDate(p.verified_at)}</p>
              {p.bio && <p className="mt-3 whitespace-pre-line text-charcoal-900">{p.bio}</p>}
            </section>
          </article>
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:self-start">
            <div className="rounded-[var(--radius-panel)] bg-sand-100 p-6">
              {l.from_price_minor != null && (
                <>
                  <p className="text-[0.875rem] text-stone-600">From, per person</p>
                  <p className="text-[2rem] font-semibold tabular-nums text-forest-900">{money(l.from_price_minor, l.currency)}</p>
                  {l.pass_through_minor > 0 && <p className="mt-1 text-[0.875rem] text-stone-600">Includes {money(l.pass_through_minor, l.currency)} of park fees, permits and taxes{l.pass_through_note ? ` (${l.pass_through_note})` : ''}, paid on to the authorities.</p>}
                </>
              )}
              {!v ? (
                <div className="mt-5 grid gap-3"><ButtonLink href={signIn} arrow>{l.booking_mode === 'enquire' ? 'Sign in to enquire' : 'Sign in to book'}</ButtonLink><p className="text-[0.8125rem] text-stone-600">We’ll email you a sign-in link. No password needed.</p></div>
              ) : l.booking_mode === 'enquire' ? (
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
                <div className="mt-5"><ActionForm action={bookListing} submit={l.booking_mode === 'instant' ? 'Reserve and pay' : 'Send booking request'}>
                  <input type="hidden" name="slug" value={slug} /><input type="hidden" name="listing_id" value={l.id} />
                  {dates?.length ? (
                    <div><label htmlFor="bd" className={labelCls}>Date</label><select id="bd" name="availability_id" required={l.booking_mode === 'instant'} className={fieldCls}>
                      {l.booking_mode !== 'instant' && <option value="">Another date (add it in your message)</option>}
                      {dates.map((d) => <option key={d.id} value={d.id}>{fmtDate(d.start_date)} · {d.seats} left{d.price_minor != null ? ` · ${money(d.price_minor, l.currency)}` : ''}</option>)}</select></div>
                  ) : l.booking_mode === 'instant' ? <p className="text-charcoal-900">No open dates right now.</p> : (
                    <div><label htmlFor="bsd" className={labelCls}>Preferred start date</label><input id="bsd" name="start_date" type="date" className={fieldCls} /></div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="bt" className={labelCls}>Travellers</label><input id="bt" name="travellers" type="number" min={1} max={l.capacity ?? 100} defaultValue={2} required className={fieldCls} /></div>
                    <div><label htmlFor="bn" className={labelCls}>Lead traveller</label><input id="bn" name="name" required defaultValue={v.displayName ?? ''} className={fieldCls} /></div>
                  </div>
                  <div><label htmlFor="bm" className={labelCls}>Message (optional)</label><textarea id="bm" name="message" rows={3} maxLength={4000} className={`${fieldCls} py-3`} /></div>
                  <p className="text-[0.8125rem] text-stone-600">{l.booking_mode === 'instant' ? 'Places are held for 30 minutes while you pay.' : 'The partner replies within 48 hours. You pay only once they accept.'}</p>
                </ActionForm></div>
              )}
              <div className="mt-4"><TestBadge /></div>
            </div>
            <p className="mt-3 text-[0.8125rem] text-stone-600">Questions first? <Link href="/contact" className="link-underline text-forest-900">Talk to us</Link></p>
          </aside>
        </div>
      </div>
    </div>
  );
}
