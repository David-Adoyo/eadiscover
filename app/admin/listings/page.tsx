import type { Metadata } from 'next';
import Image from 'next/image';
import { asPhotos, photoUrl } from '@/lib/listingPhotos';
import { groupLabel, monthsLabel, type PriceTier, type RouteStop } from '@/lib/commerce/pricing';
import { placeByKey } from '@/lib/guides/placeIndex';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { fieldCls } from '@/components/account/fields';
import { money } from '@/lib/commerce/commission';
import { reviewListing } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Listings · Admin', robots: { index: false } };

export default async function AdminListings({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  await requireStaff('listings');
  const sp = await searchParams;
  const { data } = await supabaseAdmin().from('listings').select('id, slug, title, summary, body, status, booking_mode, from_price_minor, pass_through_minor, pass_through_note, currency, itinerary, price_tiers, price_excludes, photos, departure_point, updated_at, is_demo, partners!inner(name, status)').is('deleted_at', null).in('status', ['in_review', 'published', 'paused']).order('updated_at', { ascending: false }).limit(200);
  const queue = (data ?? []).filter((l) => l.status === 'in_review'), live = (data ?? []).filter((l) => l.status !== 'in_review');
  return (
    <PortalShell eyebrow="Admin" title="Listings" nav={adminNav} active="/admin/listings" intro="Check the facts, the price split and the wording (UK English, no banned clichés) before publishing.">
      {sp.err === 'unverified' && <p role="alert" className="rounded-[var(--radius-card)] bg-ochre-100 p-4">Only listings from verified partners can be published.</p>}
      <Panel title={`Review queue (${queue.length})`} id="q">
        {queue.length ? <ul className="divide-y divide-forest-900/10">{queue.map((l) => {
          const p = l.partners as unknown as { name: string; status: string };
          return (
            <li key={l.id} className="grid gap-3 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[1.125rem] font-semibold text-forest-900">{l.title}</p><p className="text-[0.8125rem] text-stone-600">{p.name} ({p.status}) · {l.booking_mode} · updated {fmtDate(l.updated_at)}</p></div><Pill s={l.status} /></div>
              {l.summary && <p className="text-[0.9375rem]">{l.summary}</p>}
              {asPhotos(l.photos).length > 0 && (
                <ul aria-label="Photos" className="flex flex-wrap gap-2">{asPhotos(l.photos).map((ph) => (
                  <li key={ph.path}><a href={photoUrl(ph.path)} target="_blank" rel="noopener" className="relative block h-20 w-28 overflow-hidden rounded-[8px] bg-sand-200"><Image src={photoUrl(ph.path)} alt={ph.alt || 'Partner photo'} fill sizes="112px" quality={60} className="object-cover" /></a></li>
                ))}</ul>
              )}
              {((l.itinerary as RouteStop[])?.length > 0 || (l.price_tiers as PriceTier[])?.length > 0) && (
                <details><summary className="cursor-pointer text-[0.875rem] font-medium text-forest-900">Route and prices</summary>
                  <ol className="mt-2 grid gap-1 text-[0.9375rem]">{(l.itinerary as RouteStop[]).map((r, i) => <li key={i}>{r.d2 ? `Days ${r.d1}–${r.d2}` : `Day ${r.d1}`}: {placeByKey(r.place)?.name ?? r.name}{r.title ? ` · ${r.title}` : ''}{r.stay ? ` · ${r.stay}` : ''}</li>)}</ol>
                  <ul className="mt-2 grid gap-1 text-[0.9375rem]">{(l.price_tiers as PriceTier[]).map((t, i) => <li key={i}>{t.label} ({monthsLabel(t.months)}, {groupLabel(t)}): {money(t.price, l.currency)} incl. {money(t.park, l.currency)} fees</li>)}</ul>
                  {l.departure_point && <p className="mt-2 text-[0.9375rem]">Starts from {l.departure_point}</p>}
                  {l.price_excludes && <p className="mt-2 whitespace-pre-line text-[0.9375rem]">Not included: {l.price_excludes}</p>}
                </details>
              )}
              {l.body && <details><summary className="cursor-pointer text-[0.875rem] font-medium text-forest-900">Full description</summary><p className="mt-2 whitespace-pre-line text-[0.9375rem]">{l.body}</p></details>}
              <p className="text-[0.875rem]">{l.from_price_minor != null ? `${money(l.from_price_minor, l.currency)} per person, of which ${money(l.pass_through_minor, l.currency)} pass-through${l.pass_through_note ? ` (${l.pass_through_note})` : ''}` : 'No price'}</p>
              <form action={reviewListing} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={l.id} />
                <label className="sr-only" htmlFor={`rn-${l.id}`}>Note to partner</label>
                <input id={`rn-${l.id}`} name="note" placeholder="Note to partner (needed when asking for changes)" className={`${fieldCls} mt-0 max-w-md flex-1`} />
                <Button type="submit" name="to" value="published" className="min-h-11 px-4">Publish</Button>
                <Button type="submit" name="to" value="draft" variant="sand" className="min-h-11 px-4">Ask for changes</Button>
              </form>
            </li>);
        })}</ul> : <Empty>Nothing waiting for review.</Empty>}
      </Panel>
      <Panel title="Live and paused" id="lv">
        {live.length ? <ul className="divide-y divide-forest-900/10">{live.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span><a href={`/listings/${l.slug}`} className="font-semibold text-forest-900 hover:underline">{l.title}</a> <span className="text-[0.8125rem] text-stone-600">· {(l.partners as unknown as { name: string }).name}</span></span>
            <span className="flex items-center gap-2"><Pill s={l.status} />{l.status === 'published' && <form action={reviewListing}><input type="hidden" name="id" value={l.id} /><Button type="submit" name="to" value="paused" variant="sand" className="min-h-11 px-4">Pause</Button></form>}</span></li>
        ))}</ul> : <Empty>No live listings yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
