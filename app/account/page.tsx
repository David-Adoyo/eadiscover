import type { Metadata } from 'next';
import Link from 'next/link';
import { requireViewer, isStaff } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { signOut } from '@/app/auth/actions';
import { openSupportCase, updateProfile } from './actions';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { SavesSync } from '@/components/account/SavesSync';
import { PasswordForm } from '@/components/account/PasswordForm';
import { submissionRef } from '@/lib/store';

const REQ_STATUS: Record<string, string> = { new: 'Received', under_review: 'Being reviewed', awaiting_customer: 'Waiting for you', preparing_proposal: 'Proposal in progress', proposal_sent: 'Proposal sent', converted: 'Booked', closed: 'Closed' };

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

const fmt = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date(d));
const Card = ({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) => (
  <section aria-labelledby={id} className="rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8">
    <h2 id={id} className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{title}</h2>
    <div className="mt-5">{children}</div>
  </section>
);

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const v = await requireViewer('/account');
  const sp = await searchParams;
  const sb = await supabaseServer();
  const [saves, moments, partners, cases, bookings] = await Promise.all([
    sb.from('saves').select('item_ref', { count: 'exact', head: true }).eq('user_id', v.id),
    sb.from('moments').select('id, place, status, created_at').eq('user_id', v.id).order('created_at', { ascending: false }),
    sb.from('partners').select('id, name, status').eq('owner_id', v.id).is('deleted_at', null),
    sb.from('support_cases').select('id, subject, status, created_at').eq('user_id', v.id).order('created_at', { ascending: false }).limit(5),
    sb.from('bookings').select('id, reference, status, listing_title, start_date').eq('traveller_id', v.id).order('created_at', { ascending: false }).limit(10),
  ]);
  // Trip requests sent before or after signing in, matched on the verified sign-in email. Read with the service key, scoped to this email only.
  const { data: requests } = await supabaseAdmin().from('submissions').select('id, topic, kind, created_at, handled_at, status').eq('email', v.email).in('kind', ['enquiry']).order('created_at', { ascending: false }).limit(10);
  return (
    <div className="pt-[var(--header-h)]">
      <SavesSync />
      <div className="wrap pb-20 pt-[clamp(1.5rem,5svh,3rem)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.9375rem] font-medium text-ochre-700">Your account</p>
            <h1 className="display mt-2 text-display-lg text-forest-900">Hello{v.displayName ? <>, <em className="text-ochre-700">{v.displayName}</em></> : ''}</h1>
            <p className="mt-2 text-stone-600">Signed in as {v.email}</p>
          </div>
          <form action={signOut}><button className="press min-h-11 rounded-full border border-forest-900/20 px-5 font-medium text-forest-900 hover:bg-forest-900/[0.05]">Sign out</button></form>
        </div>
        {sp.denied && <p role="alert" className="mt-6 rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">That area is for East Africa Discover staff only.</p>}

        <nav aria-label="Account areas" className="mt-8 flex flex-wrap gap-2">
          <Link href="/saved" className="press inline-flex min-h-11 items-center rounded-full bg-forest-900 px-5 font-medium text-ivory-50">Saved · {saves.count ?? 0}</Link>
          <Link href="/account/moments" className="press inline-flex min-h-11 items-center rounded-full bg-sand-200 px-5 font-medium text-forest-900">My moments</Link>
          {(partners.data?.length ?? 0) > 0 ? <Link href="/partner" className="press inline-flex min-h-11 items-center rounded-full bg-sand-200 px-5 font-medium text-forest-900">Partner portal</Link> : <Link href="/partners/apply" className="press inline-flex min-h-11 items-center rounded-full bg-sand-200 px-5 font-medium text-forest-900">Apply as a partner</Link>}
          {isStaff(v) && <Link href="/admin" className="press inline-flex min-h-11 items-center rounded-full bg-ochre-500 px-5 font-medium text-[#0b0f0e] hover:bg-ochre-400">Admin</Link>}
        </nav>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2"><Card title="Password" id="acc-pw"><PasswordForm /></Card></div>
          <Card title="Trips and bookings" id="acc-trips">
            {(bookings.data?.length ?? 0) > 0 ? (
              <ul className="divide-y divide-forest-900/10">
                {bookings.data!.map((b) => (
                  <li key={b.id}><Link href={`/account/bookings/${b.reference}`} className="flex items-center justify-between gap-4 py-3 text-forest-900 hover:underline"><span><span className="font-semibold">{b.listing_title}</span><span className="block text-[0.8125rem] text-stone-600">{b.reference} · {b.start_date ? fmt(b.start_date) : 'Dates to confirm'}</span></span><span className="rounded-full bg-paper px-3 py-1 text-[0.75rem] font-semibold">{b.status.replace(/_/g, ' ')}</span></Link></li>
                ))}
              </ul>
            ) : <p className="text-charcoal-900">No bookings yet. When you book with a verified partner, your trip appears here.</p>}
            <p className="mt-4"><Link href="/messages" className="link-underline font-semibold text-forest-900">Messages with partners</Link><span className="block text-[0.8125rem] text-stone-600">Your enquiries and booking conversations. All contact with partners happens here.</span></p>
            <h3 className="mt-6 text-[0.9375rem] font-semibold text-forest-900">Trip requests</h3>
            {(requests?.length ?? 0) > 0 ? (
              <ul className="mt-2 divide-y divide-forest-900/10">
                {requests!.map((r) => <li key={r.id} className="flex justify-between gap-4 py-2.5 text-[0.9375rem]"><span>{r.topic.replace(/^plan:/, 'Journey: ').replace(/\+/g, ', ')}</span><span className="text-right text-stone-600">{submissionRef(r.id)} · {fmt(r.created_at)} · {REQ_STATUS[(r as { status?: string }).status ?? ''] ?? (r.handled_at ? 'Closed' : 'With our team')}</span></li>)}
              </ul>
            ) : <p className="mt-2 text-charcoal-900">None yet. <Link href="/plan" className="link-underline text-forest-900">Plan a journey</Link></p>}
          </Card>

          <Card title="Your details" id="acc-profile">
            <ActionForm action={updateProfile} submit="Save details">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label htmlFor="dn" className={labelCls}>Name to show</label><input id="dn" name="display_name" defaultValue={v.displayName ?? ''} maxLength={80} autoComplete="name" className={fieldCls} /></div>
                <div><label htmlFor="hc" className={labelCls}>Home country</label><input id="hc" name="home_country" defaultValue={v.homeCountry ?? ''} maxLength={80} autoComplete="country-name" className={fieldCls} /></div>
              </div>
              <div><label htmlFor="cur" className={labelCls}>Preferred currency</label>
                <select id="cur" name="currency" defaultValue={v.currency} className={fieldCls}>{['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'].map((c) => <option key={c}>{c}</option>)}</select></div>
              <label className="flex min-h-11 items-start gap-3 text-[0.875rem] text-stone-600"><input type="checkbox" name="marketing" defaultChecked={v.marketingConsent} className="mt-0.5 h-5 w-5 accent-forest-900" />Send me occasional letters about new journeys and the best seasons. I can unsubscribe at any time.</label>
            </ActionForm>
          </Card>

          <Card title="My moments" id="acc-moments">
            {(moments.data?.length ?? 0) > 0 ? (
              <ul className="divide-y divide-forest-900/10">{moments.data!.map((m) => <li key={m.id} className="flex justify-between gap-4 py-2.5"><span>{m.place}</span><span className="text-stone-600">{m.status.replace(/_/g, ' ')}</span></li>)}</ul>
            ) : <p className="text-charcoal-900">After a trip booked through East Africa Discover, you can share your best moment here.</p>}
            <Link href="/account/moments" className="link-underline mt-4 inline-block font-medium text-forest-900">Manage moments</Link>
          </Card>

          <Card title="Help" id="acc-help">
            {(cases.data?.length ?? 0) > 0 && <ul className="mb-5 divide-y divide-forest-900/10">{cases.data!.map((c) => <li key={c.id} className="flex justify-between gap-4 py-2.5 text-[0.9375rem]"><span>{c.subject}</span><span className="text-stone-600">{c.status}</span></li>)}</ul>}
            <ActionForm action={openSupportCase} submit="Send" resetOnOk>
              <div><label htmlFor="sub" className={labelCls}>Subject</label><input id="sub" name="subject" required maxLength={160} className={fieldCls} /></div>
              <div><label htmlFor="body" className={labelCls}>How can we help?</label><textarea id="body" name="body" required rows={4} maxLength={6000} className={`${fieldCls} py-3`} /></div>
            </ActionForm>
          </Card>
        </div>
      </div>
    </div>
  );
}
