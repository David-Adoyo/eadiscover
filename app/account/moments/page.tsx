import type { Metadata } from 'next';
import Link from 'next/link';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { eligibility } from '@/lib/moments';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { Button } from '@/components/ui/Button';
import { MARKETS } from '@/lib/partner';
import { shareMoment, withdrawMoment } from './actions';

export const metadata: Metadata = { title: 'My moments', robots: { index: false } };

const INVITE: Record<string, string> = { ok: 'Invitation accepted. You can share your moment below.', invalid: 'That invitation link has expired, been used or isn’t meant for this account.', limit: 'Too many attempts. Please try again later.' };

export default async function MyMoments({ searchParams }: { searchParams: Promise<{ sent?: string; invite?: string }> }) {
  const v = await requireViewer('/account/moments');
  const sp = await searchParams;
  const sb = await supabaseServer();
  const [{ data: mine }, el] = await Promise.all([sb.from('moments').select('id, place, status, moderator_note, created_at').eq('user_id', v.id).order('created_at', { ascending: false }), eligibility(v.id)]);
  const options = [...el.bookings.map((b) => [`b:${b.reference}`, `${b.listing_title} (${b.reference})`]), ...el.invitations.map((i, n) => [`i:${i.id}`, `Invitation ${n + 1}`])];
  return (
    <PortalShell eyebrow="Your account" title={<>My <em className="text-ochre-700">moments</em></>} intro="Share a photo and a few words from a trip you took with us. Our editors check every moment before it’s published, and you can withdraw it at any time.">
      {sp.sent && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">Thank you. Your moment is with our editors.</p>}
      {sp.invite && <p role={sp.invite === 'ok' ? 'status' : 'alert'} className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">{INVITE[sp.invite]}</p>}
      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <Panel title="Share a moment" id="share">
          {options.length ? (
            <ActionForm action={shareMoment} submit="Send to our editors">
              <div><label htmlFor="mb" className={labelCls}>Trip</label><select id="mb" name="basis" className={fieldCls}>{options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="mdn" className={labelCls}>Name to show</label><input id="mdn" name="display_name" required maxLength={60} defaultValue={v.displayName ?? ''} className={fieldCls} /></div>
                <div><label htmlFor="mpl" className={labelCls}>Where was this?</label><input id="mpl" name="place" required maxLength={120} className={fieldCls} /></div>
                <div><label htmlFor="mmk" className={labelCls}>Country</label><select id="mmk" name="market" className={fieldCls}>{MARKETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label htmlFor="mmo" className={labelCls}>Month</label><select id="mmo" name="trip_month" className={fieldCls}><option value="">—</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2026, i, 1).toLocaleString('en-GB', { month: 'short' })}</option>)}</select></div>
                  <div><label htmlFor="myr" className={labelCls}>Year</label><input id="myr" name="trip_year" type="number" min={2000} max={2100} defaultValue={new Date().getFullYear()} className={fieldCls} /></div>
                </div>
              </div>
              <div><label htmlFor="mds" className={labelCls}>A few words</label><textarea id="mds" name="description" rows={4} maxLength={1200} className={`${fieldCls} py-3`} /></div>
              <div><label htmlFor="mph" className={labelCls}>Photos (up to 4)</label><input id="mph" name="photos" type="file" multiple required accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className={`${fieldCls} py-2.5`} />
                <p className="mt-1 text-[0.8125rem] text-stone-600">We remove location data and other hidden details from every photo.</p></div>
              <fieldset className="grid gap-2"><legend className="sr-only">Consent</legend>
                <label className="flex min-h-11 items-start gap-3 text-[0.875rem]"><input type="checkbox" name="consent_publish" required className="mt-0.5 h-5 w-5 accent-forest-900" />I took these photos (or have the photographer’s permission) and agree that East Africa Discover may publish this moment on its website.</label>
                <label className="flex min-h-11 items-start gap-3 text-[0.875rem]"><input type="checkbox" name="consent_people" required className="mt-0.5 h-5 w-5 accent-forest-900" />Anyone who can be recognised has agreed to appear, including parents or guardians for children.</label>
                <label className="flex min-h-11 items-start gap-3 text-[0.875rem]"><input type="checkbox" name="consent_marketing" className="mt-0.5 h-5 w-5 accent-forest-900" />You may also use it in newsletters and social media (optional).</label>
              </fieldset>
            </ActionForm>
          ) : <Empty>Moments can be shared after a completed trip booked through East Africa Discover, or with an invitation from our team. <Link href="/destinations" className="link-underline text-forest-900">Find your next trip</Link>.</Empty>}
        </Panel>
        <Panel title="Your moments" id="mine">
          {mine?.length ? <ul className="divide-y divide-forest-900/10">{mine.map((m) => (
            <li key={m.id} className="grid gap-2 py-3"><div className="flex items-center justify-between gap-3"><span className="font-semibold text-forest-900">{m.place}</span><Pill s={m.status} /></div>
              <span className="text-[0.8125rem] text-stone-600">{fmtDate(m.created_at)}</span>{m.moderator_note && <span className="text-[0.875rem]">Editor: {m.moderator_note}</span>}
              {!['withdrawn', 'removed', 'rejected'].includes(m.status) && <form action={withdrawMoment}><input type="hidden" name="id" value={m.id} /><Button type="submit" variant="sand" className="min-h-11 px-4">Withdraw</Button></form>}</li>
          ))}</ul> : <Empty>None yet.</Empty>}
        </Panel>
      </div>
    </PortalShell>
  );
}
