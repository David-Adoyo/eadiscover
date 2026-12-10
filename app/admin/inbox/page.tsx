import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { markHandled, setCaseStatus } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Inbox · Admin', robots: { index: false } };

export default async function Inbox() {
  await requireStaff();
  const db = supabaseAdmin();
  const [{ data: subs }, { data: cases }] = await Promise.all([
    db.from('submissions').select('*').is('handled_at', null).order('created_at', { ascending: false }).limit(200),
    db.from('support_cases').select('*').neq('status', 'resolved').order('created_at', { ascending: false }).limit(200),
  ]);
  return (
    <PortalShell eyebrow="Admin" title="Inbox" nav={adminNav} active="/admin/inbox" intro="Trip requests, interest sign-ups, newsletter sign-ups and help cases. Reply by email, then mark them handled.">
      <Panel title={`Help cases (${cases?.length ?? 0})`} id="hc">
        {cases?.length ? <ul className="divide-y divide-forest-900/10">{cases.map((c) => (
          <li key={c.id} className="grid gap-2 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900">{c.subject}</p><Pill s={c.status} /></div>
            <p className="text-[0.8125rem] text-stone-600"><a href={`mailto:${c.email}`} className="link-underline">{c.email}</a> · {fmtDate(c.created_at)}</p><p className="whitespace-pre-line text-[0.9375rem]">{c.body}</p>
            <form action={setCaseStatus} className="flex gap-2"><input type="hidden" name="id" value={c.id} /><Button type="submit" name="status" value="waiting" variant="sand" className="min-h-11 px-4">Waiting on traveller</Button><Button type="submit" name="status" value="resolved" className="min-h-11 px-4">Resolved</Button></form></li>
        ))}</ul> : <Empty>No open cases.</Empty>}
      </Panel>
      <Panel title={`Messages and sign-ups (${subs?.length ?? 0})`} id="ms">
        {subs?.length ? <ul className="divide-y divide-forest-900/10">{subs.map((s) => (
          <li key={s.id} className="grid gap-2 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900">{s.topic}</p><Pill s={s.kind} /></div>
            <p className="text-[0.8125rem] text-stone-600">{s.name ? `${s.name} · ` : ''}<a href={`mailto:${s.email}`} className="link-underline">{s.email}</a> · {fmtDate(s.created_at)}</p>{s.message && <p className="whitespace-pre-line text-[0.9375rem]">{s.message}</p>}
            <form action={markHandled}><input type="hidden" name="id" value={s.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark handled</Button></form></li>
        ))}</ul> : <Empty>Inbox clear.</Empty>}
      </Panel>
    </PortalShell>
  );
}
