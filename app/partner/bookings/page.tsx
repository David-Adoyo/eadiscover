import type { Metadata } from 'next';
import { PortalShell, Panel, Pill, Table, Empty, TestBadge, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { completeBooking, decideBooking } from '../actions';
import { partnerNav } from '../nav';
import { requirePartner } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';
import { expireHolds } from '@/lib/commerce/bookings';
import { money } from '@/lib/commerce/commission';
import Link from 'next/link';
import { redactContacts } from '@/lib/contactGuard';
import { firstName } from '@/lib/messages';

export const metadata: Metadata = { title: 'Bookings', robots: { index: false } };

export default async function PartnerBookings() {
  const { partner } = await requirePartner();
  await expireHolds();
  const sb = await supabaseServer();
  const [{ data: bookings }, { data: enquiries }] = await Promise.all([
    sb.from('bookings').select('id, reference, listing_title, status, start_date, travellers, traveller_name, message, currency, gross_minor, pass_through_minor, commissionable_minor, commission_rate_bps, commission_minor, processing_fee_policy, processing_fee_minor, partner_net_minor, is_test, created_at').eq('partner_id', partner.id).order('created_at', { ascending: false }).limit(100),
    sb.from('enquiries').select('id, name, message, travel_month, travellers, status, created_at').eq('partner_id', partner.id).order('created_at', { ascending: false }).limit(50),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const m = (n: number, c: string) => money(n, c);
  return (
    <PortalShell eyebrow="Partner portal" title="Bookings" nav={partnerNav} active="/partner/bookings" intro="Every booking shows exactly how the amount splits: what the traveller paid, the park fees passed to you, the commission and what you receive.">
      <Panel title="Bookings" id="bk" aside={<TestBadge />}>
        {bookings?.length ? (
          <Table caption="Bookings" head={['Booking', 'Traveller pays', 'Park fees', 'Commission', 'You receive', 'Status', '']} rows={bookings.map((b) => [
            <span key="b"><span className="font-semibold text-forest-900">{b.listing_title}</span><span className="block text-[0.8125rem] text-stone-600">{b.reference} · {b.start_date ? fmtDate(b.start_date) : 'date to agree'} · {b.travellers} pax · {['confirmed', 'completed'].includes(b.status) ? b.traveller_name : firstName(b.traveller_name)}</span><Link href={`/messages/booking/${b.id}`} className="link-underline mt-1 inline-block text-[0.8125rem] font-semibold text-forest-900">Messages</Link>{b.message && <span className="mt-1 block max-w-xs text-[0.8125rem]">“{redactContacts(b.message)}”</span>}</span>,
            m(b.gross_minor, b.currency), m(b.pass_through_minor, b.currency),
            <span key="c">{m(b.commission_minor, b.currency)}<span className="block text-[0.8125rem] text-stone-600">{b.commission_rate_bps / 100}% of {m(b.commissionable_minor, b.currency)}</span></span>,
            <span key="n" className="font-semibold">{m(b.partner_net_minor, b.currency)}{b.processing_fee_policy === 'passed_to_partner' && b.processing_fee_minor > 0 && <span className="block text-[0.8125rem] font-normal text-stone-600">after {m(b.processing_fee_minor, b.currency)} processing</span>}</span>,
            <Pill key="s" s={b.status} />,
            b.status === 'requested' ? (
              <div key="a" className="flex gap-2">
                <form action={decideBooking}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="accept" value="1" /><Button type="submit" className="min-h-11 px-4">Accept</Button></form>
                <form action={decideBooking}><input type="hidden" name="id" value={b.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Decline</Button></form>
              </div>
            ) : b.status === 'confirmed' && (!b.start_date || b.start_date <= today) ? (
              <form key="a" action={completeBooking}><input type="hidden" name="id" value={b.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark completed</Button></form>
            ) : null,
          ])} />
        ) : <Empty>No bookings yet.</Empty>}
      </Panel>
      <Panel title="Enquiries" id="enq">
        {enquiries?.length ? (
          <ul className="divide-y divide-forest-900/10">{enquiries.map((e) => (
            <li key={e.id} className="py-4"><p className="font-semibold text-forest-900">{firstName(e.name)}</p>
              <p className="text-[0.8125rem] text-stone-600">{fmtDate(e.created_at)}{e.travellers ? ` · ${e.travellers} travellers` : ''}{e.travel_month ? ` · ${new Date(2026, e.travel_month - 1, 1).toLocaleString('en-GB', { month: 'long' })}` : ''}</p>
              <p className="mt-2 whitespace-pre-line">{redactContacts(e.message)}</p>
              <Link href={`/messages/enquiry/${e.id}`} className="link-underline mt-3 inline-block font-semibold text-forest-900">Reply in messages</Link></li>
          ))}</ul>
        ) : <Empty>No enquiries yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
