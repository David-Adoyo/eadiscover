import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel, Pill, Table, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { ListingForm } from '@/components/partner/ListingForm';
import Image from 'next/image';
import { PhotoInput } from '@/components/account/PhotoInput';
import { addAvailability, editListingPhoto, removeAvailability, setListingStatus, uploadListingPhotos } from '../../actions';
import { asPhotos, MAX_LISTING_PHOTOS, photoUrl } from '@/lib/listingPhotos';
import { partnerNav } from '../../nav';
import { requirePartner } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';
import { money, quote } from '@/lib/commerce/commission';
import { rateFor } from '@/lib/commerce/server';

export const metadata: Metadata = { title: 'Edit listing', robots: { index: false } };

const ACTIONS: Record<string, [string, string][]> = {
  draft: [['in_review', 'Send for review'], ['archived', 'Archive']],
  in_review: [['draft', 'Back to draft'], ['archived', 'Archive']],
  published: [['paused', 'Pause bookings']],
  paused: [['in_review', 'Send for review again'], ['archived', 'Archive']],
};

export default async function EditListing({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const { partner } = await requirePartner();
  const sb = await supabaseServer();
  const { data: l } = await sb.from('listings').select('*').eq('id', id).eq('partner_id', partner.id).is('deleted_at', null).maybeSingle();
  if (!l) notFound();
  const photos = asPhotos(l.photos);
  const { data: dates } = await sb.from('availability').select('*').eq('listing_id', id).order('start_date');
  const r = await rateFor({ productType: l.product_type, partnerId: partner.id, listingId: l.id, foundingUntil: partner.founding_partner_until });
  const q = l.from_price_minor != null ? quote(l.from_price_minor, l.pass_through_minor ?? 0, r.rateBps, { policy: r.settings.processing_fee_policy, bps: r.settings.processing_fee_bps }) : null;
  return (
    <PortalShell eyebrow="Partner portal" title={l.title} nav={partnerNav} active="/partner/listings"
      intro={<span className="flex flex-wrap items-center gap-3"><Pill s={l.status} />{l.status === 'published' && <Link href={`/listings/${l.slug}`} className="link-underline text-forest-900">View public page</Link>}</span>}>
      {sp.created && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">Draft created. Add dates, then send it for review.</p>}
      {l.review_note && <p className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900"><strong>Editor’s note:</strong> {l.review_note}</p>}
      <div className="flex flex-wrap gap-2">
        {(ACTIONS[l.status] ?? []).map(([to, label]) => (
          <form key={to} action={setListingStatus}><input type="hidden" name="id" value={l.id} /><input type="hidden" name="to" value={to} /><Button type="submit" variant={to === 'in_review' ? 'primary' : 'sand'}>{label}</Button></form>
        ))}
      </div>
      <Panel title="Photos" id="photos" aside={<span className="text-[0.875rem] text-stone-600">{photos.length} of {MAX_LISTING_PHOTOS}</span>}>
        <p className="max-w-[62ch] text-[0.9375rem] text-charcoal-900">Real photos of your trips, vehicles, camps and guides. The first photo is the cover. Please don’t use stock images or photos of people who haven’t agreed to appear.</p>
        {photos.length > 0 ? (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((ph, i) => {
              const hidden = (op: string) => <><input type="hidden" name="listing_id" value={l.id} /><input type="hidden" name="path" value={ph.path} /><input type="hidden" name="op" value={op} /></>;
              const btn = 'min-h-10 rounded-full px-3 text-[0.8125rem] font-medium text-forest-900 hover:bg-sand-200 disabled:opacity-40';
              const n = i + 1;
              return (
                <li key={ph.path} className="overflow-hidden rounded-[var(--radius-card)] bg-white">
                  <div className="relative aspect-[4/3] bg-sand-200">
                    <Image src={photoUrl(ph.path)} alt={ph.alt || `Photo ${n}`} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" quality={70} className="object-cover" />
                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-forest-900 px-3 py-1 text-[0.75rem] font-medium text-ivory-50">Cover</span>}
                  </div>
                  <form action={editListingPhoto} className="flex gap-2 p-3">
                    {hidden('alt')}
                    <label htmlFor={`alt${i}`} className="sr-only">Description of photo {n}</label>
                    <input id={`alt${i}`} name="alt" maxLength={200} defaultValue={ph.alt} placeholder="Describe the photo, e.g. Lions at dawn near our camp" className={`${fieldCls} mt-0 min-h-10 text-[0.875rem]`} />
                    <button className="min-h-10 shrink-0 rounded-full bg-sand-200 px-3 text-[0.8125rem] font-medium text-forest-900 hover:bg-sand-300">Save<span className="sr-only"> description of photo {n}</span></button>
                  </form>
                  <div className="flex flex-wrap gap-1 px-3 pb-3">
                    <form action={editListingPhoto}>{hidden('cover')}<button className={btn} disabled={i === 0}>Make cover<span className="sr-only"> (photo {n})</span></button></form>
                    <form action={editListingPhoto}>{hidden('left')}<button className={btn} disabled={i === 0} aria-label={`Move photo ${n} earlier`}>Earlier</button></form>
                    <form action={editListingPhoto}>{hidden('right')}<button className={btn} disabled={i === photos.length - 1} aria-label={`Move photo ${n} later`}>Later</button></form>
                    <form action={editListingPhoto}>{hidden('delete')}<button className={`${btn} text-error`} aria-label={`Delete photo ${n}`}>Delete</button></form>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <div className="mt-5"><Empty>No photos yet. Until you add some, travellers see an illustrative photo of the destination.</Empty></div>}
        {photos.length < MAX_LISTING_PHOTOS && (
          <div className="mt-6 max-w-xl">
            <ActionForm action={uploadListingPhotos} submit="Upload photos" resetOnOk>
              <input type="hidden" name="listing_id" value={l.id} />
              <div><label htmlFor="lph" className={labelCls}>Add photos</label><PhotoInput id="lph" name="photos" max={Math.min(3, MAX_LISTING_PHOTOS - photos.length)} hint="Up to 3 at a time, at least 1200 pixels wide. We resize them and remove location data." /></div>
              <label className="flex items-start gap-3 text-[0.9375rem] text-charcoal-900"><input type="checkbox" name="rights" required className="mt-1 h-5 w-5 accent-forest-900" />I took these photos or have permission to use them, and everyone recognisable in them has agreed.</label>
            </ActionForm>
          </div>
        )}
      </Panel>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_24rem]">
        <Panel title="Details" id="det"><ListingForm l={l} defaultMarket={partner.market} /></Panel>
        <div className="grid min-w-0 content-start gap-4">
          <Panel title="Per person, you receive" id="split">
            {q ? (
              <dl className="divide-y divide-forest-900/10 text-[0.9375rem]">
                {[['Traveller pays', q.grossMinor], ['Park fees and permits (no commission)', q.passThroughMinor], ['Your services', q.commissionableMinor], [`Commission at ${r.rateBps / 100}%`, -q.commissionMinor], ...(q.processingFeePolicy === 'passed_to_partner' && q.processingFeeMinor ? [['Payment processing', -q.processingFeeMinor] as [string, number]] : []), ['You receive', q.partnerNetMinor]].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between gap-3 py-2"><dt>{k}</dt><dd className="font-semibold tabular-nums text-forest-900">{money(v as number, l.currency)}</dd></div>
                ))}
              </dl>
            ) : <Empty>Add a price to see your split.</Empty>}
          </Panel>
          <Panel title="Dates" id="dates">
            {dates?.length ? (
              <Table minWidth={0} caption="Open dates" head={['Starts', 'Seats', '']} rows={dates.map((d) => [fmtDate(d.start_date), String(d.seats),
                <form key="x" action={removeAvailability}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="listing_id" value={l.id} /><button className="min-h-11 text-[0.875rem] font-medium text-error underline-offset-4 hover:underline">Remove</button></form>])} />
            ) : <Empty>No dates yet.</Empty>}
            <div className="mt-5">
              <ActionForm action={addAvailability} submit="Add date" resetOnOk>
                <input type="hidden" name="listing_id" value={l.id} />
                <div className="grid grid-cols-2 gap-3">
                  <div><label htmlFor="sd" className={labelCls}>Start</label><input id="sd" name="start_date" type="date" required className={fieldCls} /></div>
                  <div><label htmlFor="se" className={labelCls}>Seats</label><input id="se" name="seats" type="number" min={1} max={500} required defaultValue={l.capacity ?? 6} className={fieldCls} /></div>
                </div>
              </ActionForm>
            </div>
          </Panel>
        </div>
      </div>
    </PortalShell>
  );
}
