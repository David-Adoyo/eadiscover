import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel, Pill, Table, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { ListingForm } from '@/components/partner/ListingForm';
import { addAvailability, removeAvailability, setListingStatus } from '../../actions';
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
