import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { cleanFilter, financeReport } from '@/lib/finance';
import { money } from '@/lib/commerce/commission';
import { PRODUCT_TYPES } from '@/lib/partner';
import { PortalShell, Panel, Pill, Table, Empty, fmtDate } from '@/components/portal/ui';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Finance · Admin', robots: { index: false } };

const field = 'mt-1.5 block min-h-11 w-full rounded-full border border-forest-900/20 bg-paper px-4 text-[0.9375rem]';
const lbl = 'text-[0.8125rem] font-medium text-forest-900';

export default async function Finance({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff('finance');
  const sp = await searchParams;
  const f = cleanFilter(sp);
  const { rows, totals } = await financeReport(f);
  const qs = new URLSearchParams(Object.entries({ from: f.from, to: f.to, type: f.type, currency: f.currency, test: f.includeTest ? '1' : undefined }).filter(([, v]) => v) as [string, string][]);
  return (
    <PortalShell eyebrow="Admin" title="Finance" nav={adminNav} active="/admin/finance" intro="Gross booking value, commission, partner payable and refunds. Totals are per currency and count confirmed, completed and refunded bookings only.">
      <Panel title="Filter">
        <form method="get" className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto_auto]">
          <div><label htmlFor="ff" className={lbl}>From</label><input id="ff" type="date" name="from" defaultValue={f.from} className={field} /></div>
          <div><label htmlFor="ft" className={lbl}>To</label><input id="ft" type="date" name="to" defaultValue={f.to} className={field} /></div>
          <div><label htmlFor="fy" className={lbl}>Type</label><select id="fy" name="type" defaultValue={f.type ?? ''} className={field}><option value="">All types</option>{PRODUCT_TYPES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div><label htmlFor="fc" className={lbl}>Currency</label><select id="fc" name="currency" defaultValue={f.currency ?? ''} className={field}><option value="">All currencies</option>{['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'].map((c) => <option key={c}>{c}</option>)}</select></div>
          <label className="inline-flex min-h-11 items-center gap-2 text-[0.875rem]"><input type="checkbox" name="test" value="1" defaultChecked={f.includeTest} className="h-4 w-4 accent-forest-900" />Include test bookings</label>
          <button className="press min-h-11 rounded-full bg-forest-900 px-6 font-medium text-ivory-50">Show</button>
        </form>
        <p className="mt-4 text-[0.875rem]"><a href={`/admin/finance/export${qs.size ? `?${qs}` : ''}`} className="link-underline font-medium text-forest-900">Download these bookings as CSV</a></p>
      </Panel>
      <Panel title="Totals">
        {totals.length ? <Table caption="Totals per currency" head={['Currency', 'Bookings', 'Gross', 'Park fees and permits', 'Commission', 'Processing fees', 'Partner payable', 'Refunded']} rows={totals.map((t) => [t.currency, String(t.bookings), money(t.gross, t.currency), money(t.passThrough, t.currency), money(t.commission, t.currency), money(t.processingFee, t.currency), money(t.partnerNet, t.currency), money(t.refunded, t.currency)])} />
          : <Empty>No paid bookings in this period{f.includeTest ? '' : '. Test bookings are hidden; tick “Include test bookings” to see them'}.</Empty>}
        <p className="mt-3 text-[0.8125rem] text-stone-600">Payment provider fees and settlement dates are recorded once a live payment provider is connected. Until then everything here is a test transaction.</p>
      </Panel>
      <Panel title={`Bookings (${rows.length})`}>
        {rows.length ? <Table caption="Bookings in this report" minWidth={900} head={['Booking', 'Type', 'Gross', 'Commission', 'Partner payable', 'Refunded', 'Status']} rows={rows.slice(0, 300).map((r) => [
          <span key="b"><span className="font-semibold text-forest-900">{r.reference}</span><span className="block text-[0.8125rem] text-stone-600">{r.listing} · {r.partner} · {fmtDate(r.created)}{r.test ? ' · test' : ''}</span></span>,
          r.type, money(r.gross, r.currency), `${money(r.commission, r.currency)} (${r.rateBps / 100}%)`, money(r.partnerNet, r.currency), r.refunded ? money(r.refunded, r.currency) : '—', <Pill key="s" s={r.status} />,
        ])} /> : <Empty>No bookings match.</Empty>}
      </Panel>
    </PortalShell>
  );
}
