import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { expireHolds } from '@/lib/commerce/bookings';
import { money } from '@/lib/commerce/commission';
import { PortalShell, Panel, Pill, TestBadge, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { cancelBooking, payBooking, requestCancellation } from '../actions';
import { submitReview } from '@/app/reviews-actions';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';

export const metadata: Metadata = { title: 'Your booking', robots: { index: false } };

const NOTE: Record<string, string> = {
  requested: 'Waiting for the partner to accept. You won’t pay anything until they do.',
  awaiting_payment: 'Pay to confirm your places.',
  confirmed: 'Confirmed and paid. The partner will send joining details in your messages.',
  completed: 'We hope it was wonderful. You can now share a moment from your trip.',
  declined: 'The partner couldn’t take this booking. Nothing was charged.',
  cancelled: 'Cancelled. Nothing was charged.', expired: 'The hold expired before payment, so the places were released.',
  refunded: 'Refunded in full.', partially_refunded: 'Partly refunded under the cancellation policy.',
};

export default async function BookingPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ new?: string; paid?: string; payerr?: string }> }) {
  const { ref } = await params;
  const sp = await searchParams;
  const v = await requireViewer(`/account/bookings/${ref}`);
  await expireHolds();
  const sb = await supabaseServer();
  const { data: b } = await sb.from('bookings').select('id, reference, listing_id, listing_title, status, start_date, travellers, traveller_name, currency, gross_minor, hold_expires_at, is_test, created_at').eq('reference', ref).eq('traveller_id', v.id).maybeSingle();
  if (!b) notFound();
  const [{ data: items }, { data: refunds }, { data: l }] = await Promise.all([
    sb.from('booking_items').select('label, amount_minor, commissionable').eq('booking_id', b.id),
    sb.from('refunds').select('amount_minor, created_at, reason').eq('booking_id', b.id).eq('status', 'succeeded'),
    sb.from('listings').select('slug').eq('id', b.listing_id).maybeSingle(),
  ]);
  const { data: myReview } = b.status === 'completed' ? await sb.from('reviews').select('status').eq('booking_id', b.id).maybeSingle() : { data: null };
  return (
    <PortalShell eyebrow={`Booking ${b.reference}`} title={b.listing_title} intro={<span className="flex flex-wrap items-center gap-3"><Pill s={b.status} />{b.is_test && <TestBadge />}</span>}>
      {sp.new && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">{b.status === 'requested' ? 'Request sent.' : 'Places held for 30 minutes.'} {NOTE[b.status]}</p>}
      {sp.paid === '1' && b.status === 'confirmed' && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">Payment received. Your booking is confirmed.</p>}
      {(sp.paid === '0' || sp.payerr) && <p role="alert" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">The payment didn’t go through. Nothing was charged; you can try again.</p>}
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_24rem]">
        <Panel title="Trip" id="trip">
          <dl className="grid gap-3 text-[0.9375rem] sm:grid-cols-2">
            {[['Status', NOTE[b.status] ?? b.status], ['Date', b.start_date ? fmtDate(b.start_date) : 'To confirm with the partner'], ['Travellers', String(b.travellers)], ['Lead traveller', b.traveller_name], ['Booked', fmtDate(b.created_at)], ...(b.hold_expires_at && ['requested', 'awaiting_payment'].includes(b.status) ? [['Hold ends', new Date(b.hold_expires_at).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'medium', timeStyle: 'short' }) + ' EAT']] : [])].map(([k, val]) => (
              <div key={k}><dt className="text-[0.8125rem] font-semibold text-stone-600">{k}</dt><dd className="mt-1 text-charcoal-900">{val}</dd></div>
            ))}
          </dl>
          <Link href={`/messages/booking/${b.id}`} className="link-underline mt-6 mr-6 inline-block font-semibold text-forest-900">Message the partner</Link>
          {l?.slug && <Link href={`/listings/${l.slug}`} className="link-underline mt-6 inline-block text-forest-900">View the listing</Link>}
          {b.status === 'completed' && <Link href="/account/moments" className="link-underline ml-6 mt-6 inline-block text-forest-900">Share a moment</Link>}
        </Panel>
        {b.status === 'completed' && (
          <Panel title="Review this trip" id="review">
            {myReview ? (
              <p className="text-[0.9375rem] text-charcoal-900">{myReview.status === 'published' ? 'Your review is published. Thank you.' : myReview.status === 'pending' ? 'Thank you. Your review is with our team and will appear once checked.' : 'Your review wasn’t published.'}</p>
            ) : (
              <>
                <p className="mb-4 text-[0.875rem] text-stone-600">Only travellers with a completed booking can review, so every review on the site comes from a real trip. Our team checks each one before it appears.</p>
                <ActionForm action={submitReview} submit="Send review" resetOnOk event="review_sent">
                  <input type="hidden" name="ref" value={b.reference} />
                  <div><label htmlFor="rr" className={labelCls}>Rating</label><select id="rr" name="rating" required defaultValue="" className={fieldCls}><option value="" disabled>Choose</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}</select></div>
                  <div><label htmlFor="rt" className={labelCls}>Title (optional)</label><input id="rt" name="title" maxLength={120} className={fieldCls} /></div>
                  <div><label htmlFor="rb" className={labelCls}>Your review</label><textarea id="rb" name="body" required minLength={20} maxLength={3000} rows={5} className={`${fieldCls} py-3`} /></div>
                  <div><label htmlFor="rn" className={labelCls}>Name to show</label><input id="rn" name="display_name" required maxLength={60} placeholder="e.g. Amara, UK" defaultValue={v.displayName ?? ''} className={fieldCls} /></div>
                </ActionForm>
              </>
            )}
          </Panel>
        )}
        <Panel title="Price" id="price">
          <dl className="divide-y divide-forest-900/10 text-[0.9375rem]">
            {(items ?? []).map((i) => <div key={i.label} className="flex justify-between gap-3 py-2"><dt>{i.label}</dt><dd className="tabular-nums">{money(i.amount_minor, b.currency)}</dd></div>)}
            <div className="flex justify-between gap-3 py-2 font-semibold text-forest-900"><dt>Total</dt><dd className="tabular-nums">{money(b.gross_minor, b.currency)}</dd></div>
            {(refunds ?? []).map((r, i) => <div key={i} className="flex justify-between gap-3 py-2"><dt>Refunded {fmtDate(r.created_at)}</dt><dd className="tabular-nums">−{money(r.amount_minor, b.currency)}</dd></div>)}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            {b.status === 'awaiting_payment' && <form action={payBooking}><input type="hidden" name="ref" value={b.reference} /><Button type="submit" arrow>Pay {money(b.gross_minor, b.currency)}</Button></form>}
            {['requested', 'awaiting_payment'].includes(b.status) && <form action={cancelBooking}><input type="hidden" name="ref" value={b.reference} /><Button type="submit" variant="sand">Cancel</Button></form>}
          </div>
          {b.status === 'confirmed' && (
            <details className="mt-5 rounded-[var(--radius-card)] border border-forest-900/15 p-4">
              <summary className="cursor-pointer font-medium text-forest-900">Need to cancel?</summary>
              <p className="mt-2 text-[0.875rem] text-stone-600">We apply the trip’s cancellation policy, shown above, and confirm any refund by email. Your booking stays confirmed until then.</p>
              <div className="mt-3"><ActionForm action={requestCancellation} submit="Request cancellation">
                <input type="hidden" name="ref" value={b.reference} />
                <div><label htmlFor="cr" className={labelCls}>Reason (optional)</label><textarea id="cr" name="reason" rows={3} maxLength={2000} className={`${fieldCls} py-3`} /></div>
              </ActionForm></div>
            </details>
          )}
        </Panel>
      </div>
    </PortalShell>
  );
}
