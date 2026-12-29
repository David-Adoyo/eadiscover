import type { Metadata } from 'next';
import { requirePartner } from '@/lib/partner';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Empty, fmtDate } from '@/components/portal/ui';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { replyToReview } from '@/app/reviews-actions';
import { partnerNav } from '../nav';

export const metadata: Metadata = { title: 'Reviews · Partner', robots: { index: false } };

export default async function PartnerReviews() {
  const { partner } = await requirePartner();
  // Only this partner's published reviews; traveller names are the display names they chose.
  const { data } = await supabaseAdmin().from('reviews').select('id, rating, title, body, display_name, published_at, partner_reply, listings(title)').eq('partner_id', partner.id).eq('status', 'published').order('published_at', { ascending: false }).limit(200);
  const list = data ?? [];
  return (
    <PortalShell eyebrow="Partner" title="Reviews" nav={partnerNav} active="/partner/reviews" intro="Reviews from travellers who completed a trip with you, once our team has checked them. You can reply once to each, publicly. Keep contact details out: replies with phone numbers, emails or links are refused.">
      <Panel>
        {list.length ? <ul className="divide-y divide-forest-900/10">{list.map((r) => (
          <li key={r.id} className="grid gap-2 py-5">
            <p className="font-semibold text-forest-900">{r.rating} out of 5{r.title ? ` · ${r.title}` : ''}</p>
            <p className="text-[0.8125rem] text-stone-600">{(r.listings as unknown as { title: string } | null)?.title} · {r.display_name}{r.published_at ? ` · ${fmtDate(r.published_at)}` : ''}</p>
            <p className="whitespace-pre-line text-[0.9375rem]">{r.body}</p>
            {r.partner_reply ? <p className="border-l-2 border-ochre-700/40 pl-3 text-[0.875rem]"><span className="font-semibold">Your reply:</span> {r.partner_reply}</p> : (
              <ActionForm action={replyToReview} submit="Publish reply">
                <input type="hidden" name="id" value={r.id} />
                <div><label htmlFor={`rp-${r.id}`} className={labelCls}>Reply (shown under the review)</label><textarea id={`rp-${r.id}`} name="reply" rows={3} maxLength={1500} required className={`${fieldCls} py-3`} /></div>
              </ActionForm>
            )}
          </li>
        ))}</ul> : <Empty>No published reviews yet. Travellers can review once a trip is marked completed.</Empty>}
      </Panel>
    </PortalShell>
  );
}
