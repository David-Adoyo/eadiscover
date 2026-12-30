import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { settlementFor } from '@/lib/commerce/settlement';
import { money } from '@/lib/commerce/commission';
import { PortalShell, Panel, Pill, Table, Empty } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { createPayout, setPayoutStatus } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Settlements · Admin', robots: { index: false } };

const thisMonth = () => new Date().toISOString().slice(0, 7);

export default async function Settlements({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  await requireStaff('finance');
  const sp = await searchParams;
  const ym = /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.month ?? '') ? sp.month! : thisMonth();
  const { lines, payouts } = await settlementFor(ym);
  const paid = (pid: string, cur: string) => payouts.find((p) => p.partner_id === pid && p.currency === cur && p.status !== 'held');
  return (
    <PortalShell eyebrow="Admin" title="Settlements" nav={adminNav} active="/admin/settlements" intro="What each partner is owed for trips starting in a month: the amount paid, less refunds, less net commission and any processing fee. Recording a payout here does not move money; mark it paid once the bank transfer is made.">
      <Panel title="Month">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <div><label htmlFor="m" className="text-[0.8125rem] font-medium text-forest-900">Trips starting in</label><input id="m" type="month" name="month" defaultValue={ym} className="mt-1.5 block min-h-11 rounded-full border border-forest-900/20 bg-paper px-4" /></div>
          <button className="press min-h-11 rounded-full bg-forest-900 px-6 font-medium text-ivory-50">Show</button>
        </form>
      </Panel>
      <Panel title="Owed to partners">
        {lines.length ? <Table caption="Partner settlements" minWidth={760} head={['Partner', 'Bookings', 'Payable', 'Payout']} rows={lines.map((l) => {
          const p = paid(l.partnerId, l.currency);
          return [
            <span key="p"><span className="font-semibold text-forest-900">{l.partner}</span><span className="block text-[0.8125rem] text-stone-600">{l.references.join(', ')}{l.isTest ? ' · test' : ''}</span></span>,
            String(l.bookings), money(l.payableMinor, l.currency),
            p ? <div key="s" className="flex flex-wrap items-center gap-2"><Pill s={p.status} />{p.status !== 'paid' && <form action={setPayoutStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="paid" /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark paid</Button></form>}{p.status === 'scheduled' && <form action={setPayoutStatus}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value="held" /><Button type="submit" variant="sand" className="min-h-11 px-4">Hold</Button></form>}</div>
              : l.payableMinor > 0 ? <form key="c" action={createPayout}><input type="hidden" name="month" value={ym} /><input type="hidden" name="partner" value={l.partnerId} /><input type="hidden" name="currency" value={l.currency} /><Button type="submit" className="min-h-11 px-4">Record payout</Button></form> : '—',
          ];
        })} /> : <Empty>No paid bookings for trips starting in this month.</Empty>}
        <p className="mt-3 text-[0.8125rem] text-stone-600">Until a live payment provider is connected, every payout recorded here is marked as a test. Payout timing follows each partner’s agreement.</p>
      </Panel>
    </PortalShell>
  );
}
