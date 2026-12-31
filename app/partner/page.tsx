import { sweepExpiries } from '@/lib/partnerExpiry';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel, Pill } from '@/components/portal/ui';
import { updatePartnerProfile } from './actions';
import { partnerNav } from './nav';
import { requirePartner, KINDS, MARKETS, PRODUCT_TYPES } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';
import { rateFor } from '@/lib/commerce/server';

export const metadata: Metadata = { title: 'Partner portal', robots: { index: false } };

const NEXT: Record<string, string> = {
  applied: 'Upload your documents, then send your profile for review.',
  in_review: 'Our team is reviewing your documents. We’ll be in touch, usually within five working days.',
  changes_requested: 'We need a little more from you. See the notes under Verification.',
  verifying: 'Your documents look complete. We’re finishing the checks, such as references and a call.',
  expired: 'A licence, insurance or certificate has expired, so your trips are hidden. Upload the renewal under Verification.',
  verified: 'You’re verified. Published listings can be booked by travellers.',
  rejected: 'We weren’t able to verify your business. Contact us if you think this is a mistake.',
  suspended: 'Your account is paused. Your listings are hidden until we resolve this with you.',
};

export default async function PartnerHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { partner } = await requirePartner();
  await sweepExpiries();
  const sp = await searchParams;
  const sb = await supabaseServer();
  const [{ count: listings }, { count: live }, { count: requests }] = await Promise.all([
    sb.from('listings').select('id', { count: 'exact', head: true }).eq('partner_id', partner.id).is('deleted_at', null),
    sb.from('listings').select('id', { count: 'exact', head: true }).eq('partner_id', partner.id).eq('status', 'published'),
    sb.from('bookings').select('id', { count: 'exact', head: true }).eq('partner_id', partner.id).eq('status', 'requested'),
  ]);
  const rates = await Promise.all(PRODUCT_TYPES.map(async ([k, n]) => ({ n, r: await rateFor({ productType: k, partnerId: partner.id, listingId: '', foundingUntil: partner.founding_partner_until }) })));
  return (
    <PortalShell eyebrow="Partner portal" title={partner.name} nav={partnerNav} active="/partner"
      intro={<span className="flex flex-wrap items-center gap-3"><Pill s={partner.status} />{KINDS.find(([k]) => k === partner.kind)?.[1]} · {MARKETS.find(([k]) => k === partner.market)?.[1]}</span>}>
      {sp.welcome && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">Application received. Next, upload your documents under <Link href="/partner/verification" className="link-underline font-medium">Verification</Link>.</p>}
      <div className="grid gap-4 md:grid-cols-3">
        {[['Next step', NEXT[partner.status] ?? '', '/partner/verification'], ['Listings', `${listings ?? 0} in total, ${live ?? 0} live`, '/partner/listings'], ['Booking requests', `${requests ?? 0} waiting for your reply`, '/partner/bookings']].map(([t, b, h]) => (
          <Link key={t} href={h!} className="press block rounded-[var(--radius-panel)] bg-sand-100 p-6 hover:bg-sand-200"><p className="text-[0.8125rem] font-semibold text-stone-600">{t}</p><p className="mt-2 text-[1.0625rem] font-medium text-forest-900">{b}</p></Link>
        ))}
      </div>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_24rem]">
        <Panel title="Your public profile" id="pp">
          <ActionForm action={updatePartnerProfile} submit="Save profile">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="bp" className={labelCls}>Town or area</label><input id="bp" name="base_place" defaultValue={partner.base_place ?? ''} maxLength={120} className={fieldCls} /></div>
              <div><label htmlFor="ln" className={labelCls}>Tourism licence number</label><input id="ln" name="licence_number" defaultValue={partner.licence_number ?? ''} maxLength={80} className={fieldCls} /></div>
              <div><label htmlFor="ws" className={labelCls}>Website</label><input id="ws" name="website" type="url" defaultValue={partner.website ?? ''} maxLength={300} className={fieldCls} /></div>
              <div><label htmlFor="ph" className={labelCls}>Phone or WhatsApp</label><input id="ph" name="phone" type="tel" defaultValue={partner.phone ?? ''} maxLength={40} className={fieldCls} /></div>
            </div>
            <div><label htmlFor="bio" className={labelCls}>Introduction</label><textarea id="bio" name="bio" rows={6} required minLength={40} maxLength={4000} defaultValue={partner.bio ?? ''} className={`${fieldCls} py-3`} /></div>
          </ActionForm>
        </Panel>
        <Panel title="Your commission" id="cm">
          <p className="text-[0.9375rem] text-charcoal-900">Charged only on your own services. Park fees, permits and government taxes are never commissioned. The rate is fixed when each booking is made.</p>
          <dl className="mt-4 divide-y divide-forest-900/10">
            {rates.map(({ n, r }) => <div key={n} className="flex justify-between gap-4 py-2.5 text-[0.9375rem]"><dt>{n}</dt><dd className="font-semibold text-forest-900">{(r.rateBps / 100).toFixed(r.rateBps % 100 ? 1 : 0)}%</dd></div>)}
          </dl>
          {partner.founding_partner_until && <p className="mt-3 text-[0.875rem] text-stone-600">Founding-partner rate until {partner.founding_partner_until}.</p>}
          <p className="mt-3 text-[0.875rem] text-stone-600">Example: a $6,000 safari with $1,500 of park fees has $4,500 commissionable. At 12%, commission is $540 and you receive $5,460.</p>
        </Panel>
      </div>
    </PortalShell>
  );
}
