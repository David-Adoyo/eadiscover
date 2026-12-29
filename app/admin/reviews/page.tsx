import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { moderateReview } from '@/app/reviews-actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Reviews · Admin', robots: { index: false } };

/** Moderation queue. Publish what is genuine and on-topic; never edit a traveller's words. */
export default async function AdminReviews() {
  await requireStaff('reviews');
  const { data } = await supabaseAdmin().from('reviews').select('id, rating, title, body, display_name, status, created_at, listings(title, slug), partners(name)').order('created_at', { ascending: false }).limit(200);
  const list = data ?? [];
  const pending = list.filter((r) => r.status === 'pending');
  return (
    <PortalShell eyebrow="Admin" title="Reviews" nav={adminNav} active="/admin/reviews" intro="Every review comes from a completed booking. Publish genuine, on-topic reviews, good or bad. Reject only spam, abuse, personal details or reviews about something else, and say why.">
      <Panel title={`Waiting for a decision (${pending.length})`}>
        {pending.length ? <ul className="divide-y divide-forest-900/10">{pending.map((r) => {
          const l = r.listings as unknown as { title: string } | null;
          return (
            <li key={r.id} className="grid gap-2 py-5">
              <p className="font-semibold text-forest-900">{r.rating} out of 5{r.title ? ` · ${r.title}` : ''}</p>
              <p className="text-[0.8125rem] text-stone-600">{l?.title} · {(r.partners as unknown as { name: string } | null)?.name} · {r.display_name} · {fmtDate(r.created_at)}</p>
              <p className="whitespace-pre-line text-[0.9375rem]">{r.body}</p>
              <form action={moderateReview} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={r.id} />
                <label htmlFor={`n-${r.id}`} className="sr-only">Reason, if rejecting</label>
                <input id={`n-${r.id}`} name="note" maxLength={500} placeholder="Reason, if rejecting (kept internal)" className="min-h-11 min-w-0 flex-1 rounded-full border border-forest-900/20 bg-paper px-4 text-[0.875rem]" />
                <Button type="submit" name="to" value="published" className="min-h-11 px-4">Publish</Button>
                <Button type="submit" name="to" value="rejected" variant="sand" className="min-h-11 px-4">Reject</Button>
              </form>
            </li>
          );
        })}</ul> : <Empty>No reviews waiting.</Empty>}
      </Panel>
      <Panel title="Decided">
        {list.length > pending.length ? <ul className="divide-y divide-forest-900/10">{list.filter((r) => r.status !== 'pending').map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span className="text-[0.9375rem]">{(r.listings as unknown as { title: string } | null)?.title} · {r.rating}/5 · {r.display_name}</span><Pill s={r.status} /></li>
        ))}</ul> : <Empty>Nothing yet.</Empty>}
      </Panel>
    </PortalShell>
  );
}
