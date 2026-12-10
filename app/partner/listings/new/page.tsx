import type { Metadata } from 'next';
import { PortalShell, Panel } from '@/components/portal/ui';
import { ListingForm } from '@/components/partner/ListingForm';
import { partnerNav } from '../../nav';
import { requirePartner } from '@/lib/partner';

export const metadata: Metadata = { title: 'New listing', robots: { index: false } };

export default async function NewListing() {
  const { partner } = await requirePartner();
  return (
    <PortalShell eyebrow="Partner portal" title="New listing" nav={partnerNav} active="/partner/listings" intro="Saved as a draft. Nothing is public until our editors approve it.">
      <Panel><ListingForm defaultMarket={partner.market} /></Panel>
    </PortalShell>
  );
}
