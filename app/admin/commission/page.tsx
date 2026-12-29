import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { loadCommission, today } from '@/lib/commerce/server';
import { money } from '@/lib/commerce/commission';
import { PortalShell, Panel, Pill, Table, Empty, TestBadge, fmtDate } from '@/components/portal/ui';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { Button } from '@/components/ui/Button';
import { PRODUCT_TYPES, MARKETS } from '@/lib/partner';
import { addRule, setReportStatus, updateSettings } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Commission · Admin', robots: { index: false } };
const KINDS = ['accrued', 'invoiced', 'collected', 'reversed', 'disputed', 'offplatform'];

export default async function AdminCommission({ searchParams }: { searchParams: Promise<{ partner?: string; market?: string; from?: string; to?: string }> }) {
  const v = await requireStaff('commission');
  const sp = await searchParams;
  const db = supabaseAdmin();
  const { raw, settings: s } = await loadCommission();
  let lq = db.from('commission_entries').select('kind, amount_minor, currency, rate_bps, note, created_at, partner_id, partners!inner(name, market), bookings(reference)').order('created_at', { ascending: false }).limit(500);
  if (sp.partner) lq = lq.eq('partner_id', sp.partner);
  if (sp.market) lq = lq.eq('partners.market', sp.market);
  if (sp.from) lq = lq.gte('created_at', sp.from);
  if (sp.to) lq = lq.lt('created_at', sp.to);
  const [{ data: ledger }, { data: reports }, { data: partners }] = await Promise.all([lq, db.from('offplatform_reports').select('*, partners(name)').order('created_at', { ascending: false }).limit(100), db.from('partners').select('id, name').order('name')]);
  const sums = new Map<string, number>();
  for (const e of ledger ?? []) sums.set(`${e.kind}|${e.currency}`, (sums.get(`${e.kind}|${e.currency}`) ?? 0) + e.amount_minor);
  const isAdmin = v.role === 'admin';
  const live = raw.filter((r) => r.effective_from <= today() && (!r.effective_to || today() < r.effective_to));
  return (
    <PortalShell eyebrow="Admin" title="Commission" nav={adminNav} active="/admin/commission" intro={<span className="flex flex-wrap items-center gap-3">Rates are versioned: a change adds a new rule with a start date and never alters past bookings. <TestBadge /></span>}>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        <Panel title="Settings" id="set">
          <ActionForm action={updateSettings} submit={isAdmin ? 'Save settings' : 'Admins only'}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="pfp" className={labelCls}>Processing fees</label><select id="pfp" name="processing_fee_policy" defaultValue={s.processing_fee_policy} className={fieldCls}><option value="absorbed">Absorbed within commission</option><option value="passed_to_partner">Passed to partner as a line</option></select></div>
              <div><label htmlFor="pfr" className={labelCls}>Processing fee %</label><input id="pfr" name="processing_fee_pct" inputMode="decimal" defaultValue={s.processing_fee_bps / 100} className={fieldCls} /></div>
              <div><label htmlFor="lpe" className={labelCls}>Launch period ends</label><input id="lpe" name="launch_period_ends" type="date" defaultValue={s.launch_period_ends ?? ''} className={fieldCls} /></div>
              <div><label htmlFor="fpc" className={labelCls}>Founding partners (cap)</label><input id="fpc" name="founding_partner_cap" type="number" min={0} placeholder="Owner to set" defaultValue={s.founding_partner_cap ?? ''} className={fieldCls} /></div>
              <div><label htmlFor="fpr" className={labelCls}>Founding rate %</label><input id="fpr" name="founding_rate_pct" inputMode="decimal" defaultValue={s.founding_rate_bps / 100} className={fieldCls} /></div>
              <div><label htmlFor="fpm" className={labelCls}>Founding period (months)</label><input id="fpm" name="founding_months" type="number" min={1} max={60} defaultValue={s.founding_months} className={fieldCls} /></div>
              <div><label htmlFor="fnd" className={labelCls}>Notice before founding rate ends (days)</label><input id="fnd" name="founding_notice_days" type="number" min={1} placeholder="Owner to set" defaultValue={s.founding_notice_days ?? ''} className={fieldCls} /></div>
              <div><label htmlFor="opd" className={labelCls}>Off-platform reporting window (days)</label><input id="opd" name="offplatform_reporting_days" type="number" min={1} placeholder="Owner to set" defaultValue={s.offplatform_reporting_days ?? ''} className={fieldCls} /></div>
            </div>
          </ActionForm>
        </Panel>
        <Panel title="Add a rate or override" id="rule">
          <ActionForm action={addRule} submit={isAdmin ? 'Add rate' : 'Admins only'}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="rs" className={labelCls}>Applies to</label><select id="rs" name="scope" className={fieldCls}><option value="default">Default for a product type</option><option value="partner">One partner</option><option value="listing">One listing</option></select></div>
              <div><label htmlFor="rpt" className={labelCls}>Product type (defaults)</label><select id="rpt" name="product_type" className={fieldCls}>{PRODUCT_TYPES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
              <div><label htmlFor="rph" className={labelCls}>Phase (defaults)</label><select id="rph" name="phase" className={fieldCls}><option value="launch">Launch</option><option value="target">Target</option></select></div>
              <div><label htmlFor="rti" className={labelCls}>Partner or listing ID (overrides)</label><input id="rti" name="target_id" className={fieldCls} /></div>
              <div><label htmlFor="rr" className={labelCls}>Rate %</label><input id="rr" name="rate_pct" inputMode="decimal" required className={fieldCls} /></div>
              <div><label htmlFor="rf" className={labelCls}>Starts</label><input id="rf" name="effective_from" type="date" required defaultValue={today()} className={fieldCls} /></div>
              <div><label htmlFor="rto" className={labelCls}>Ends (optional)</label><input id="rto" name="effective_to" type="date" className={fieldCls} /></div>
              <div><label htmlFor="rre" className={labelCls}>Reason</label><input id="rre" name="reason" className={fieldCls} /></div>
            </div>
          </ActionForm>
        </Panel>
      </div>
      <Panel title="Rates in force today" id="live">
        <Table caption="Commission rules in force" head={['Applies to', 'Phase', 'Rate', 'Since', 'Until', 'Reason']} rows={live.map((r) => [r.scope === 'default' ? PRODUCT_TYPES.find(([k]) => k === r.product_type)?.[1] : `${r.scope} ${String(r.partner_id ?? r.listing_id).slice(0, 8)}…`, r.phase, `${r.rate_bps / 100}%`, r.effective_from, r.effective_to ?? '—', r.reason ?? ''])} />
        <details className="mt-4"><summary className="cursor-pointer text-[0.875rem] font-medium text-forest-900">Full rate history ({raw.length})</summary>
          <div className="mt-3"><Table caption="Rate history" head={['#', 'Applies to', 'Phase', 'Rate', 'From', 'To', 'Created']} rows={[...raw].reverse().map((r) => [String(r.id), r.scope === 'default' ? r.product_type : `${r.scope} ${String(r.partner_id ?? r.listing_id).slice(0, 8)}…`, r.phase, `${r.rate_bps / 100}%`, r.effective_from, r.effective_to ?? '—', fmtDate(r.created_at)])} /></div></details>
      </Panel>
      <Panel title="Ledger" id="ledger">
        <form className="mb-5 grid gap-3 sm:grid-cols-5 sm:items-end">
          <div><label htmlFor="fp" className={labelCls}>Partner</label><select id="fp" name="partner" defaultValue={sp.partner ?? ''} className={fieldCls}><option value="">All</option>{(partners ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div><label htmlFor="fm" className={labelCls}>Country</label><select id="fm" name="market" defaultValue={sp.market ?? ''} className={fieldCls}><option value="">All</option>{MARKETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div><label htmlFor="ff" className={labelCls}>From</label><input id="ff" name="from" type="date" defaultValue={sp.from ?? ''} className={fieldCls} /></div>
          <div><label htmlFor="ft" className={labelCls}>Before</label><input id="ft" name="to" type="date" defaultValue={sp.to ?? ''} className={fieldCls} /></div>
          <Button type="submit" variant="sand">Filter</Button>
        </form>
        <div className="mb-5 flex flex-wrap gap-2">{KINDS.flatMap((k) => [...sums.entries()].filter(([key]) => key.startsWith(`${k}|`)).map(([key, v]) => <span key={key} className="rounded-full bg-paper px-4 py-2 text-[0.875rem]"><span className="capitalize">{k}</span>: <strong className="tabular-nums">{money(v, key.split('|')[1]!)}</strong></span>))}</div>
        {ledger?.length ? <Table caption="Commission ledger" head={['Date', 'Partner', 'Entry', 'Booking', 'Amount']} rows={ledger.map((e) => [fmtDate(e.created_at), (e.partners as unknown as { name: string }).name, <span key="k" className="capitalize">{e.kind}{e.note ? <span className="block text-[0.8125rem] normal-case text-stone-600">{e.note}</span> : null}</span>, (e.bookings as unknown as { reference: string } | null)?.reference ?? '—', money(e.amount_minor, e.currency)])} /> : <Empty>No ledger entries for this filter.</Empty>}
      </Panel>
      <Panel title="Off-platform conversions" id="op">
        {reports?.length ? <Table caption="Off-platform reports" head={['Partner', 'Reference', 'Confirmed', 'Total (pass-through)', 'Status', '']} rows={reports.map((r) => [(r.partners as { name: string } | null)?.name ?? '', r.enquiry_ref, fmtDate(r.confirmed_on), `${money(r.gross_minor, r.currency)} (${money(r.pass_through_minor, r.currency)})`, <Pill key="s" s={r.status} />,
          <form key="f" action={setReportStatus} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={r.id} />{r.status !== 'invoiced' && <Button type="submit" name="status" value="invoiced" className="min-h-11 px-4">Invoice</Button>}<Button type="submit" name="status" value="disputed" variant="sand" className="min-h-11 px-4">Disputed</Button><Button type="submit" name="status" value="flagged" variant="sand" className="min-h-11 px-4">Flag</Button></form>])} /> : <Empty>No reports yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
