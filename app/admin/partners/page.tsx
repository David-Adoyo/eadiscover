import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Table, Empty, fmtDate } from '@/components/portal/ui';
import { MARKETS } from '@/lib/partner';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Partners · Admin', robots: { index: false } };
const ORDER = ['in_review', 'changes_requested', 'applied', 'verified', 'suspended', 'rejected'];

export default async function AdminPartners() {
  await requireStaff('partners');
  const { data } = await supabaseAdmin().from('partners').select('id, name, kind, market, status, created_at, founding_partner_until, is_demo').is('deleted_at', null).order('created_at', { ascending: false }).limit(500);
  const rows = (data ?? []).sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  return (
    <PortalShell eyebrow="Admin" title="Partners" nav={adminNav} active="/admin/partners">
      <Panel>
        {rows.length ? <Table caption="Partners" head={['Partner', 'Country', 'Applied', 'Status']} rows={rows.map((p) => [
          <Link key="n" href={`/admin/partners/${p.id}`} className="font-semibold text-forest-900 hover:underline">{p.name}{p.founding_partner_until ? ' · founding' : ''}{p.is_demo ? ' · demo' : ''}</Link>,
          MARKETS.find(([k]) => k === p.market)?.[1] ?? p.market, fmtDate(p.created_at), <Pill key="s" s={p.status} />])} /> : <Empty>No partner applications yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
