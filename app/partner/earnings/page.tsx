import type { Metadata } from 'next';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel, Pill, Table, Empty, TestBadge, fmtDate } from '@/components/portal/ui';
import { ButtonLink } from '@/components/ui/Button';
import { reportOffPlatform } from '../actions';
import { partnerNav } from '../nav';
import { requirePartner } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';
import { money } from '@/lib/commerce/commission';
import { loadCommission } from '@/lib/commerce/server';

export const metadata: Metadata = { title: 'Earnings', robots: { index: false } };

export default async function Earnings() {
  const { partner } = await requirePartner();
  const sb = await supabaseServer();
  const { data: payouts } = await sb.from('payouts').select('id, period_start, currency, amount_minor, status, is_test').eq('partner_id', partner.id).order('period_start', { ascending: false }).limit(24);
  const [{ data: bookings }, { data: ledger }, { data: reports }, { settings }] = await Promise.all([
    sb.from('bookings').select('id, currency, gross_minor, pass_through_minor, commission_minor, processing_fee_minor, processing_fee_policy, partner_net_minor, status, refunds(amount_minor, status)').eq('partner_id', partner.id).in('status', ['confirmed', 'completed', 'partially_refunded']),
    sb.from('commission_entries').select('kind, amount_minor, currency, note, created_at, bookings(reference)').eq('partner_id', partner.id).order('created_at', { ascending: false }).limit(100),
    sb.from('offplatform_reports').select('enquiry_ref, confirmed_on, gross_minor, pass_through_minor, currency, status').eq('partner_id', partner.id).order('created_at', { ascending: false }),
    loadCommission(),
  ]);
  const totals = new Map<string, { gross: number; pass: number; com: number; net: number }>();
  const reversed = new Map<string, number>();
  for (const e of ledger ?? []) { const r = (e.bookings as unknown as { reference: string } | null); if (e.kind === 'reversed' && r) reversed.set(r.reference, (reversed.get(r.reference) ?? 0) + e.amount_minor); }
  const { data: refs } = await sb.from('bookings').select('id, reference').eq('partner_id', partner.id);
  const refOf = new Map((refs ?? []).map((r) => [r.id, r.reference]));
  for (const b of bookings ?? []) {
    // Partly refunded bookings count only what the partner kept, with commission reduced to match.
    const refunded = ((b.refunds ?? []) as { amount_minor: number; status: string }[]).filter((r) => r.status === 'succeeded').reduce((a, r) => a + r.amount_minor, 0);
    const kept = b.gross_minor - refunded;
    const pass = b.gross_minor ? Math.round((b.pass_through_minor * kept) / b.gross_minor) : 0;
    const com = b.commission_minor + (reversed.get(refOf.get(b.id) ?? '') ?? 0);
    const fee = b.processing_fee_policy === 'passed_to_partner' && !refunded ? b.processing_fee_minor : 0;
    const t = totals.get(b.currency) ?? { gross: 0, pass: 0, com: 0, net: 0 };
    t.gross += kept; t.pass += pass; t.com += com; t.net += kept - com - fee; totals.set(b.currency, t);
  }
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i); return d.toISOString().slice(0, 7); });
  return (
    <PortalShell eyebrow="Partner portal" title="Earnings" nav={partnerNav} active="/partner/earnings" intro={<span className="flex flex-wrap items-center gap-3">Totals for confirmed and completed bookings. <TestBadge /></span>}>
      <div className="grid gap-4 md:grid-cols-4">
        {[...totals.entries()].flatMap(([c, t]) => [['Travellers paid (after refunds)', t.gross], ['Park fees passed to you', t.pass], ['Commission', t.com], ['You receive', t.net]].map(([k, v]) => (
          <div key={`${c}${k}`} className="rounded-[var(--radius-panel)] bg-sand-100 p-6"><p className="text-[0.8125rem] font-semibold text-stone-600">{k}</p><p className="mt-2 text-[1.5rem] font-semibold tabular-nums text-forest-900">{money(v as number, c)}</p></div>
        )))}
        {!totals.size && <div className="rounded-[var(--radius-panel)] bg-sand-100 p-6 md:col-span-4"><Empty>No paid bookings yet.</Empty></div>}
      </div>
      <Panel title="Payouts" id="payouts">
        {payouts?.length ? <ul className="divide-y divide-forest-900/10">{payouts.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-[0.9375rem]"><span>Trips starting {new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(p.period_start))}{p.is_test ? ' · test' : ''}</span><span className="flex items-center gap-3"><span className="font-semibold text-forest-900">{money(p.amount_minor, p.currency)}</span><Pill s={p.status} /></span></li>
        ))}</ul> : <p className="text-[0.9375rem] text-stone-600">No payouts yet. Each payout lists the bookings it covers; timing follows your partner agreement.</p>}
      </Panel>
      <Panel title="Monthly statements" id="st">
        <div className="flex flex-wrap gap-2">{months.map((m) => <ButtonLink key={m} href={`/partner/earnings/statement?month=${m}`} variant="sand" prefetch={false}>{new Date(`${m}-01T00:00:00Z`).toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })} (CSV)</ButtonLink>)}</div>
        <p className="mt-3 text-[0.875rem] text-stone-600">PDF statements will be added alongside the live payment provider.</p>
      </Panel>
      <Panel title="Commission ledger" id="lg">
        {ledger?.length ? <Table caption="Commission ledger" head={['Date', 'Entry', 'Booking', 'Amount']} rows={ledger.map((e) => [fmtDate(e.created_at), <span key="k" className="capitalize">{e.kind}{e.note ? <span className="block text-[0.8125rem] normal-case text-stone-600">{e.note}</span> : null}</span>, (e.bookings as unknown as { reference: string } | null)?.reference ?? '—', <span key="a" className="tabular-nums">{money(e.amount_minor, e.currency)}</span>])} /> : <Empty>No entries yet.</Empty>}
      </Panel>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        <Panel title="Report a booking made off the platform" id="op">
          <p className="mb-4 text-[0.9375rem] text-charcoal-900">If a traveller who found you here books with you directly, report it{settings.offplatform_reporting_days ? ` within ${settings.offplatform_reporting_days} days` : ''}. We’ll invoice the usual commission on your own services only.</p>
          <ActionForm action={reportOffPlatform} submit="Report" resetOnOk>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="er" className={labelCls}>Enquiry or traveller reference</label><input id="er" name="enquiry_ref" required className={fieldCls} /></div>
              <div><label htmlFor="co" className={labelCls}>Date confirmed</label><input id="co" name="confirmed_on" type="date" required className={fieldCls} /></div>
              <div><label htmlFor="cu" className={labelCls}>Currency</label><select id="cu" name="currency" className={fieldCls}>{['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'].map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label htmlFor="gr" className={labelCls}>Total price</label><input id="gr" name="gross" inputMode="decimal" required className={fieldCls} /></div>
              <div className="sm:col-span-2"><label htmlFor="pt" className={labelCls}>Of which park fees and permits</label><input id="pt" name="pass_through" inputMode="decimal" className={fieldCls} /></div>
            </div>
            <div><label htmlFor="nt" className={labelCls}>Note (optional)</label><textarea id="nt" name="note" rows={2} className={`${fieldCls} py-3`} /></div>
          </ActionForm>
        </Panel>
        <Panel title="Your reports" id="rp">
          {reports?.length ? <Table caption="Off-platform reports" head={['Reference', 'Confirmed', 'Total', 'Status']} rows={reports.map((r) => [r.enquiry_ref, fmtDate(r.confirmed_on), money(r.gross_minor, r.currency), <Pill key="s" s={r.status} />])} /> : <Empty>None reported.</Empty>}
        </Panel>
      </div>
    </PortalShell>
  );
}
