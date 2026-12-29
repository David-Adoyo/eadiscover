import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { addSubmissionNote, assignSubmission, markHandled, setCaseStatus, setSubmissionStatus } from '../actions';
import { submissionRef } from '@/lib/store';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Inbox · Admin', robots: { index: false } };

const STATUSES: [string, string][] = [['new', 'New'], ['under_review', 'Under review'], ['awaiting_customer', 'Awaiting traveller'], ['preparing_proposal', 'Preparing proposal'], ['proposal_sent', 'Proposal sent'], ['converted', 'Converted to booking'], ['closed', 'Closed']];
type Sub = { id: number; kind: string; topic: string; email: string; name: string | null; message: string | null; created_at: string; status?: string; assigned_to?: string | null };
type Note = { id: number; submission_id: number; author_id: string | null; body: string; created_at: string };

export default async function Inbox({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const me = await requireStaff('inbox');
  const { show } = await searchParams;
  const db = supabaseAdmin();
  // The workflow columns arrive with migration 20261229000100; until then fall back to "handled".
  let workflow = true;
  let q = await db.from('submissions').select('*').neq('status', show === 'closed' ? '__none__' : 'closed').order('created_at', { ascending: false }).limit(200);
  if (q.error) { workflow = false; q = await db.from('submissions').select('*').is('handled_at', null).order('created_at', { ascending: false }).limit(200); }
  const subs = (q.data ?? []) as Sub[];
  const { data: cases } = await db.from('support_cases').select('*').neq('status', 'resolved').order('created_at', { ascending: false }).limit(200);
  const notes = new Map<number, Note[]>();
  if (workflow && subs.length) {
    const { data } = await db.from('submission_notes').select('*').in('submission_id', subs.map((x) => x.id)).order('created_at');
    for (const n of (data ?? []) as Note[]) notes.set(n.submission_id, [...(notes.get(n.submission_id) ?? []), n]);
  }
  const trips = subs.filter((x) => x.kind === 'enquiry');
  const other = subs.filter((x) => x.kind !== 'enquiry');
  return (
    <PortalShell eyebrow="Admin" title="Inbox" nav={adminNav} active="/admin/inbox" intro="Trip requests, interest sign-ups, newsletter sign-ups and help cases. Reply by email, then mark them handled.">
      <Panel title={`Help cases (${cases?.length ?? 0})`} id="hc">
        {cases?.length ? <ul className="divide-y divide-forest-900/10">{cases.map((c) => (
          <li key={c.id} className="grid gap-2 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900">{c.subject}</p><Pill s={c.status} /></div>
            <p className="text-[0.8125rem] text-stone-600"><a href={`mailto:${c.email}`} className="link-underline">{c.email}</a> · {fmtDate(c.created_at)}</p><p className="whitespace-pre-line text-[0.9375rem]">{c.body}</p>
            <form action={setCaseStatus} className="flex gap-2"><input type="hidden" name="id" value={c.id} /><Button type="submit" name="status" value="waiting" variant="sand" className="min-h-11 px-4">Waiting on traveller</Button><Button type="submit" name="status" value="resolved" className="min-h-11 px-4">Resolved</Button></form></li>
        ))}</ul> : <Empty>No open cases.</Empty>}
      </Panel>
      <Panel title={`Trip requests and enquiries (${trips.length})`} id="tr">
        {!workflow && <p className="mb-3 rounded-[10px] bg-ochre-100 p-3 text-[0.875rem] text-forest-900">Statuses, assignment and notes switch on once the database change <code>20261229000100_enquiry_workflow.sql</code> is run in Supabase.</p>}
        {workflow && <p className="mb-3 text-[0.875rem] text-stone-600">{show === 'closed' ? <a href="/admin/inbox" className="link-underline">Hide closed</a> : <a href="/admin/inbox?show=closed" className="link-underline">Show closed too</a>}</p>}
        {trips.length ? <ul className="divide-y divide-forest-900/10">{trips.map((s) => (
          <li key={s.id} className="grid gap-2 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900"><span className="tabular-nums text-stone-600">{submissionRef(s.id)}</span> · {s.topic}</p>{workflow && <Pill s={s.status ?? 'new'} />}</div>
            <p className="text-[0.8125rem] text-stone-600">{s.name ? `${s.name} · ` : ''}<a href={`mailto:${s.email}?subject=${encodeURIComponent(`Your trip request ${submissionRef(s.id)}`)}`} className="link-underline">{s.email}</a> · {fmtDate(s.created_at)}{workflow ? ` · ${s.assigned_to ? (s.assigned_to === me.id ? 'Assigned to you' : 'Assigned to a colleague') : 'Unassigned'}` : ''}</p>
            {s.message && <p className="whitespace-pre-line text-[0.9375rem]">{s.message}</p>}
            {workflow ? (
              <div className="grid gap-3">
                <div className="flex flex-wrap gap-2">
                  <form action={setSubmissionStatus} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={s.id} />
                    <label htmlFor={`st-${s.id}`} className="sr-only">Status for {submissionRef(s.id)}</label>
                    <select id={`st-${s.id}`} name="status" defaultValue={s.status ?? 'new'} className="min-h-11 rounded-full border border-forest-900/20 bg-paper px-4 text-[0.875rem]">{STATUSES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
                    <label className="inline-flex min-h-11 items-center gap-2 text-[0.875rem]"><input type="checkbox" name="notify" defaultChecked className="h-4 w-4 accent-forest-900" />Email the traveller</label>
                    <Button type="submit" variant="sand" className="min-h-11 px-4">Update status</Button></form>
                  <form action={assignSubmission}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value={s.assigned_to === me.id ? 'none' : 'me'} /><Button type="submit" variant="sand" className="min-h-11 px-4">{s.assigned_to === me.id ? 'Unassign me' : 'Assign to me'}</Button></form>
                </div>
                {(notes.get(s.id) ?? []).length > 0 && <ul className="grid gap-1.5 rounded-[10px] bg-sand-100 p-3 text-[0.875rem]">{notes.get(s.id)!.map((n) => <li key={n.id}><span className="text-stone-600">{fmtDate(n.created_at)}{n.author_id === me.id ? ' · you' : ''}:</span> {n.body}</li>)}</ul>}
                <form action={addSubmissionNote} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={s.id} />
                  <label htmlFor={`nt-${s.id}`} className="sr-only">Internal note for {submissionRef(s.id)}</label>
                  <input id={`nt-${s.id}`} name="body" maxLength={4000} placeholder="Internal note (team only)" className="min-h-11 min-w-0 flex-1 rounded-full border border-forest-900/20 bg-paper px-4 text-[0.875rem]" />
                  <Button type="submit" variant="sand" className="min-h-11 px-4">Add note</Button></form>
              </div>
            ) : <form action={markHandled}><input type="hidden" name="id" value={s.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark handled</Button></form>}
          </li>
        ))}</ul> : <Empty>No open trip requests.</Empty>}
      </Panel>
      <Panel title={`Sign-ups (${other.length})`} id="ms">
        {other.length ? <ul className="divide-y divide-forest-900/10">{other.map((s) => (
          <li key={s.id} className="grid gap-2 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900">{s.topic}</p><Pill s={s.kind} /></div>
            <p className="text-[0.8125rem] text-stone-600">{s.name ? `${s.name} · ` : ''}<a href={`mailto:${s.email}`} className="link-underline">{s.email}</a> · {fmtDate(s.created_at)}</p>{s.message && <p className="whitespace-pre-line text-[0.9375rem]">{s.message}</p>}
            <form action={markHandled}><input type="hidden" name="id" value={s.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Mark handled</Button></form></li>
        ))}</ul> : <Empty>Inbox clear.</Empty>}
      </Panel>
    </PortalShell>
  );
}
