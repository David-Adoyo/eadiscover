import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Table } from '@/components/portal/ui';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Audit log · Admin', robots: { index: false } };

export default async function Audit() {
  await requireStaff('audit');
  const { data } = await supabaseAdmin().from('audit_log').select('*').order('created_at', { ascending: false }).limit(300);
  return (
    <PortalShell eyebrow="Admin" title="Audit log" nav={adminNav} active="/admin/audit" intro="Append-only. The latest 300 entries.">
      <Panel><Table caption="Audit log" head={['When (EAT)', 'Actor', 'Action', 'Entity', 'Detail']} rows={(data ?? []).map((a) => [
        new Date(a.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'short', timeStyle: 'medium' }), a.actor_id ? `${String(a.actor_id).slice(0, 8)}…` : 'system', a.action, `${a.entity} ${String(a.entity_id ?? '').slice(0, 8)}`, <code key="d" className="break-all text-[0.75rem]">{JSON.stringify(a.detail)}</code>])} /></Panel>
    </PortalShell>
  );
}
