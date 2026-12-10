import type { Metadata } from 'next';
import Link from 'next/link';
import { PortalShell, Panel, Pill, Table, Empty } from '@/components/portal/ui';
import { ButtonLink } from '@/components/ui/Button';
import { partnerNav } from '../nav';
import { requirePartner } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';
import { money } from '@/lib/commerce/commission';

export const metadata: Metadata = { title: 'Listings', robots: { index: false } };

export default async function Listings() {
  const { partner } = await requirePartner();
  const sb = await supabaseServer();
  const { data } = await sb.from('listings').select('id, title, status, booking_mode, from_price_minor, currency, market, review_note').eq('partner_id', partner.id).is('deleted_at', null).neq('status', 'archived').order('updated_at', { ascending: false });
  return (
    <PortalShell eyebrow="Partner portal" title="Listings" nav={partnerNav} active="/partner/listings" actions={<ButtonLink href="/partner/listings/new" arrow>New listing</ButtonLink>}
      intro={partner.status === 'verified' ? 'Send a listing for review when it’s ready. Our editors check every listing before it goes live.' : 'You can prepare listings now. They can go live once you’re verified.'}>
      <Panel>
        {data?.length ? (
          <Table caption="Your listings" head={['Listing', 'Booking', 'From', 'Status']} rows={data.map((l) => [
            <Link key="t" href={`/partner/listings/${l.id}`} className="font-semibold text-forest-900 hover:underline">{l.title}</Link>,
            l.booking_mode === 'instant' ? 'Instant' : l.booking_mode === 'request' ? 'Request' : 'Enquiry',
            l.from_price_minor != null ? money(l.from_price_minor, l.currency) : '—',
            <Pill key="s" s={l.status} />,
          ])} />
        ) : <Empty>No listings yet. <Link href="/partner/listings/new" className="link-underline text-forest-900">Create your first</Link>.</Empty>}
      </Panel>
    </PortalShell>
  );
}
