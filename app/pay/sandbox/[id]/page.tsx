import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, TestBadge } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { money } from '@/lib/commerce/commission';
import { sandboxPay } from '../../actions';

export const metadata: Metadata = { title: 'Test checkout', robots: { index: false } };

export default async function SandboxCheckout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await requireViewer('/account');
  const { data: pay } = await supabaseAdmin().from('payments').select('id, amount_minor, currency, status, bookings!inner(reference, traveller_id, listing_title)').eq('id', id).maybeSingle();
  const b = pay?.bookings as unknown as { reference: string; traveller_id: string; listing_title: string } | undefined;
  if (!pay || !b || b.traveller_id !== v.id) notFound();
  return (
    <PortalShell eyebrow="Checkout" title={<>Test <em className="text-ochre-700">payment</em></>} intro={<span className="flex flex-wrap items-center gap-3"><TestBadge /> No card is charged. A real payment provider will replace this page once one is chosen.</span>}>
      <Panel className="max-w-xl">
        <p className="text-stone-600">{b.listing_title} · {b.reference}</p>
        <p className="mt-2 text-[2rem] font-semibold tabular-nums text-forest-900">{money(pay.amount_minor, pay.currency)}</p>
        {pay.status === 'pending' ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <form action={sandboxPay}><input type="hidden" name="payment_id" value={pay.id} /><Button type="submit">Simulate successful payment</Button></form>
            <form action={sandboxPay}><input type="hidden" name="payment_id" value={pay.id} /><input type="hidden" name="outcome" value="fail" /><Button type="submit" variant="sand">Simulate declined card</Button></form>
          </div>
        ) : <p className="mt-6 text-charcoal-900">This payment is {pay.status}.</p>}
      </Panel>
    </PortalShell>
  );
}
