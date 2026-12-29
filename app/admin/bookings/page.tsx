import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { expireHolds } from '@/lib/commerce/bookings';
import { money } from '@/lib/commerce/commission';
import { PortalShell, Panel, Pill, Table, Empty, TestBadge, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { RefundForm } from '@/components/admin/RefundForm';
import { adminComplete } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Bookings · Admin', robots: { index: false } };

export default async function AdminBookings() {
  await requireStaff('bookings');
  await expireHolds();
  const { data } = await supabaseAdmin().from('bookings').select('*, partners(name)').order('created_at', { ascending: false }).limit(200);
  return (
    <PortalShell eyebrow="Admin" title="Bookings" nav={adminNav} active="/admin/bookings" intro={<TestBadge />}>
      <Panel>
        {data?.length ? <Table caption="Bookings" head={['Booking', 'Gross', 'Pass-through', 'Commission', 'Partner net', 'Status']} rows={data.map((b) => [
          <span key="b"><span className="font-semibold text-forest-900">{b.reference}</span><span className="block text-[0.8125rem] text-stone-600">{b.listing_title} · {(b.partners as { name: string } | null)?.name} · {b.traveller_name} ({b.traveller_email}) · {b.start_date ? fmtDate(b.start_date) : 'no date'} · {b.travellers} pax</span></span>,
          money(b.gross_minor, b.currency), money(b.pass_through_minor, b.currency), `${money(b.commission_minor, b.currency)} (${b.commission_rate_bps / 100}%)`, money(b.partner_net_minor, b.currency),
          <div key="s"><Pill s={b.status} />{['confirmed', 'completed'].includes(b.status) && <RefundForm id={b.id} currency={b.currency} />}{b.status === 'confirmed' && <form action={adminComplete} className="mt-2"><input type="hidden" name="id" value={b.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark completed</Button></form>}</div>])} /> : <Empty>No bookings yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
