import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, Empty, Table, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { fieldCls } from '@/components/account/fields';
import { InviteForm } from '@/components/admin/InviteForm';
import { moderateMoment, revokeInvitation } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Moments · Admin', robots: { index: false } };

export default async function AdminMoments() {
  await requireStaff('moments');
  const db = supabaseAdmin();
  const [{ data: moments }, { data: invites }] = await Promise.all([
    db.from('moments').select('*, moment_images(id, original_path, public_path, alt, position)').in('status', ['submitted', 'approved', 'changes_requested']).order('created_at', { ascending: false }).limit(100),
    db.from('moment_invitations').select('id, email, expires_at, used_at, revoked_at, created_at').order('created_at', { ascending: false }).limit(50),
  ]);
  const signed = new Map<string, string>();
  for (const m of moments ?? []) for (const im of (m.moment_images ?? []) as { original_path: string }[]) {
    const { data } = await db.storage.from('moments-private').createSignedUrl(im.original_path, 600);
    if (data) signed.set(im.original_path, data.signedUrl);
  }
  return (
    <PortalShell eyebrow="Admin" title="Moments" nav={adminNav} active="/admin/moments" intro="Only travellers with a completed booking or an invitation can share. Check consent, faces and wording before approving.">
      <Panel title="Queue and published" id="mq">
        {moments?.length ? <ul className="divide-y divide-forest-900/10">{moments.map((m) => (
          <li key={m.id} className="grid gap-3 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-forest-900">{m.place} · {m.display_name}{m.featured ? ' · featured' : ''}</p><Pill s={m.status} /></div>
            <p className="text-[0.8125rem] text-stone-600">{m.booking_ref ? `Booking ${m.booking_ref}` : 'By invitation'} · consents: publish {m.consent_publish ? 'yes' : 'no'}, people {m.consent_people ? 'yes' : 'no'}, marketing {m.consent_marketing ? 'yes' : 'no'} · terms {m.consent_terms_version} · {fmtDate(m.created_at)}</p>
            {m.description && <p className="text-[0.9375rem]">{m.description}</p>}
            <div className="flex flex-wrap gap-2">{((m.moment_images ?? []) as { id: string; original_path: string; alt: string | null }[]).map((im) => signed.get(im.original_path) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={im.id} src={signed.get(im.original_path)} alt={im.alt ?? 'Submitted photo'} className="h-32 w-auto rounded-[10px] object-cover" />
            ))}</div>
            <form action={moderateMoment} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <input type="hidden" name="id" value={m.id} />
              <label className="sr-only" htmlFor={`ma-${m.id}`}>Alt text</label><input id={`ma-${m.id}`} name="alt" placeholder="Alt text for the cover photo" defaultValue={(m.moment_images?.[0] as { alt: string | null } | undefined)?.alt ?? ''} className={`${fieldCls} mt-0`} />
              <label className="sr-only" htmlFor={`mn-${m.id}`}>Note to traveller</label><input id={`mn-${m.id}`} name="note" placeholder="Note to traveller" className={`${fieldCls} mt-0`} />
              <label className="flex min-h-11 items-center gap-2 text-[0.875rem]"><input type="checkbox" name="featured" defaultChecked={m.featured} className="h-5 w-5 accent-forest-900" />Feature</label>
              <div className="flex flex-wrap gap-2 sm:col-span-3">
                <Button type="submit" name="status" value="approved" className="min-h-11 px-4">Approve</Button>
                <Button type="submit" name="status" value="changes_requested" variant="sand" className="min-h-11 px-4">Ask for changes</Button>
                <Button type="submit" name="status" value="rejected" variant="sand" className="min-h-11 px-4">Reject</Button>
                {m.status === 'approved' && <Button type="submit" name="status" value="removed" variant="sand" className="min-h-11 px-4">Remove</Button>}
              </div>
            </form>
          </li>))}</ul> : <Empty>No moments yet. They appear here once travellers share them.</Empty>}
      </Panel>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        <Panel title="Invite a traveller" id="inv"><InviteForm /></Panel>
        <Panel title="Invitations" id="il">
          {invites?.length ? <Table caption="Invitations" head={['Created', 'For', 'State', '']} rows={invites.map((i) => {
            const state = i.used_at ? 'used' : i.revoked_at ? 'revoked' : new Date(i.expires_at) < new Date() ? 'expired' : 'open';
            return [fmtDate(i.created_at), i.email ?? 'anyone with the link', state, state === 'open' ? <form key="r" action={revokeInvitation}><input type="hidden" name="id" value={i.id} /><button className="min-h-11 text-[0.875rem] font-medium text-error hover:underline">Revoke</button></form> : null];
          })} /> : <Empty>None issued.</Empty>}
        </Panel>
      </div>
    </PortalShell>
  );
}
