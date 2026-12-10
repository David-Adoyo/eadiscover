'use client';
import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { fieldCls, labelCls } from '@/components/account/fields';
import { issueInvitation } from '@/app/admin/actions';

type R = { status: 'idle' | 'ok' | 'error'; message?: string; link?: string };
/** Issues a single-use invitation. The token is only ever shown here, once; the database stores its hash. */
export function InviteForm() {
  const [s, run, pending] = useActionState<R, FormData>(issueInvitation, { status: 'idle' });
  const full = s.link && typeof window !== 'undefined' ? `${window.location.origin}${s.link}` : s.link;
  return (
    <form action={run} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="ie" className={labelCls}>Traveller’s email (optional)</label><input id="ie" name="email" type="email" className={fieldCls} /></div>
        <div><label htmlFor="id" className={labelCls}>Valid for (days)</label><input id="id" name="days" type="number" min={1} max={90} defaultValue={30} className={fieldCls} /></div>
      </div>
      <div><Button type="submit" disabled={pending}>{pending ? 'Creating…' : 'Create invitation link'}</Button></div>
      {s.message && <p role={s.status === 'error' ? 'alert' : 'status'} className="text-[0.875rem]">{s.message}</p>}
      {full && <input readOnly aria-label="Invitation link" value={full} onFocus={(e) => e.currentTarget.select()} className={`${fieldCls} font-mono text-[0.8125rem]`} />}
    </form>
  );
}
