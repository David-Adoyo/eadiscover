import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Table, Empty } from '@/components/portal/ui';
import { adminNav } from '../nav';
import { money } from '@/lib/commerce/commission';
import { MARKETS } from '@/lib/partner';
import { summarise, type BRow, type ERow } from '@/lib/analyticsMath';

export const metadata: Metadata = { title: 'Analytics · Admin', robots: { index: false } };
const RANGES = [['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last 12 months'], ['all', 'All time']] as const;

export default async function Analytics({ searchParams }: { searchParams: Promise<{ range?: string; test?: string }> }) {
  await requireStaff('finance');
  const sp = await searchParams;
  const range = RANGES.find(([k]) => k === sp.range)?.[0] ?? '90';
  const includeTest = sp.test === '1';
  const since = range === 'all' ? null : new Date(Date.now() - Number(range) * 864e5).toISOString();
  const db = supabaseAdmin();
  let bq = db.from('bookings').select('status, gross_minor, commission_minor, currency, is_test, partners(name), listings(market)').limit(5000);
  let eq = db.from('submissions').select('*').limit(10000);
  if (since) { bq = bq.gte('created_at', since); eq = eq.gte('created_at', since); }
  const [{ data: bd }, { data: ed }] = await Promise.all([bq, eq]);
  const bookings: BRow[] = (bd ?? []).map((r) => ({
    status: r.status, gross_minor: r.gross_minor, commission_minor: r.commission_minor, currency: r.currency, is_test: !!r.is_test,
    partner: (r.partners as unknown as { name: string } | null)?.name ?? '—', market: (r.listings as unknown as { market: string } | null)?.market ?? 'unknown',
  }));
  // Trip requests record their countries in the topic, e.g. "plan:kenya+tanzania".
  const enquiries: ERow[] = (ed ?? []).map((r: { kind: string; topic: string; status?: string | null }) => ({
    kind: r.kind, topic: r.topic.startsWith('plan:') ? 'Trip planner' : r.topic, status: r.status ?? null,
    market: r.topic.startsWith('plan:') ? r.topic.slice(5).split('+').filter((k) => k !== 'unsure').join(',') : null,
  }));
  const s = summarise(bookings, enquiries, includeTest);
  const fmt = (m: Record<string, number>) => (Object.keys(m).length ? Object.entries(m).map(([c, v]) => money(v, c)).join(' · ') : '—');
  const mk = (k: string) => MARKETS.find(([x]) => x === k)?.[1] ?? k;
  const href = (o: { range?: string; test?: boolean }) => `?${new URLSearchParams({ range: o.range ?? range, ...((o.test ?? includeTest) ? { test: '1' } : {}) })}`;
  const tiles: [string, string][] = [
    ['Trip requests', String(s.enquiries)], ['Requests converted to bookings', s.conversion == null ? '—' : `${Math.round(s.conversion * 100)}%`],
    ['Bookings made', String(s.bookings)], ['Paid bookings', String(s.paidBookings)],
    ['Gross booking value', fmt(s.gbv)], ['Commission earned', fmt(s.commission)],
    ['Cancelled or refunded', String(s.cancelled)], ['Newsletter and interest sign-ups', String(s.signups)],
  ];
  return (
    <PortalShell eyebrow="Admin" title="Analytics" nav={adminNav} active="/admin/analytics"
      intro="Counted from the database: trip requests, bookings and payments. Amounts stay in their own currency and are never converted.">
      <nav aria-label="Period" className="mb-6 flex flex-wrap gap-2">
        {RANGES.map(([k, n]) => (
          <Link key={k} href={href({ range: k })} aria-current={k === range ? 'page' : undefined}
            className={`press inline-flex min-h-11 items-center rounded-full px-4 text-[0.875rem] ${k === range ? 'bg-forest-900 text-ivory-50' : 'bg-sand-100 text-forest-900'}`}>{n}</Link>
        ))}
        <Link href={href({ test: !includeTest })} className="press inline-flex min-h-11 items-center rounded-full bg-sand-100 px-4 text-[0.875rem] text-forest-900">{includeTest ? 'Hide test bookings' : 'Include test bookings'}</Link>
      </nav>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([t, v]) => (
          <div key={t} className="rounded-[var(--radius-panel)] bg-sand-100 p-6">
            <p className="text-[1.5rem] font-semibold tabular-nums text-forest-900">{v}</p>
            <p className="mt-1 text-[0.875rem] text-stone-600">{t}</p>
          </div>
        ))}
      </div>
      <Panel title="Destination demand">
        {s.markets.length
          ? <Table caption="Destination demand" head={['Country', 'Trip requests', 'Paid bookings']} rows={s.markets.map((m) => [mk(m.key), String(m.enquiries), String(m.bookings)])} />
          : <Empty>No trip requests or bookings in this period.</Empty>}
      </Panel>
      <Panel title="Partner performance">
        {s.partners.length
          ? <Table caption="Partner performance" head={['Partner', 'Paid bookings', 'Gross booking value']} rows={s.partners.map((p) => [p.name, String(p.bookings), fmt(p.gbv)])} />
          : <Empty>No paid bookings in this period.</Empty>}
      </Panel>
      <Panel title="Where requests come from">
        {s.sources.length
          ? <Table caption="Request sources" head={['Form', 'Count']} rows={s.sources.map((x) => [x.topic, String(x.n)])} />
          : <Empty>No form submissions in this period.</Empty>}
        <p className="mt-3 text-[0.8125rem] text-stone-600">Website visits and traffic sources are in Vercel Analytics.</p>
      </Panel>
    </PortalShell>
  );
}
