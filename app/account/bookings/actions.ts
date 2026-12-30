'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireViewer } from '@/lib/auth';
import { cancelUnpaid, startPayment } from '@/lib/commerce/bookings';

export async function payBooking(fd: FormData) {
  const ref = String(fd.get('ref') ?? '');
  const v = await requireViewer(`/account/bookings/${ref}`);
  const url = await startPayment(v.id, ref);
  redirect(url ?? `/account/bookings/${ref}?payerr=1`);
}

export async function cancelBooking(fd: FormData) {
  const ref = String(fd.get('ref') ?? '');
  const v = await requireViewer(`/account/bookings/${ref}`);
  await cancelUnpaid(v.id, ref);
  revalidatePath(`/account/bookings/${ref}`);
}

/** A traveller asks to cancel a confirmed booking. Staff apply the partner's policy and issue any refund from Admin → Bookings. */
export async function requestCancellation(_p: { status: 'idle' | 'ok' | 'error'; message?: string }, fd: FormData): Promise<{ status: 'idle' | 'ok' | 'error'; message?: string }> {
  const v = await requireViewer('/account/bookings');
  const ref = String(fd.get('ref') ?? '').slice(0, 20);
  const reason = String(fd.get('reason') ?? '').trim().slice(0, 2000);
  const { supabaseServer } = await import('@/lib/supabase/server');
  const { supabaseAdmin } = await import('@/lib/supabase/admin');
  const { findContacts, contactMessage } = await import('@/lib/contactGuard');
  const { rateLimit, notify } = await import('@/lib/guard');
  const { alertTeam, link } = await import('@/lib/email');
  if (!(await rateLimit('cancel', 5, 3600, v.id))) return { status: 'error', message: 'Too many requests. Please try again later.' };
  const hits = findContacts(reason);
  if (hits.length) return { status: 'error', message: contactMessage(hits, 'Requests') };
  const sb = await supabaseServer();
  const { data: b } = await sb.from('bookings').select('id, reference, status, listing_title, partner_id').eq('reference', ref).eq('traveller_id', v.id).maybeSingle();
  if (!b || !['confirmed'].includes(b.status)) return { status: 'error', message: 'Only a confirmed booking can be cancelled this way.' };
  const subject = `Cancellation request ${b.reference}`;
  const { data: open } = await sb.from('support_cases').select('id').eq('user_id', v.id).eq('subject', subject).neq('status', 'closed').limit(1);
  if (open?.length) return { status: 'ok', message: 'We already have your cancellation request and will reply by email.' };
  const { error } = await sb.from('support_cases').insert({ user_id: v.id, email: v.email, subject, body: `Booking ${b.reference}: ${b.listing_title}\n\nReason: ${reason || 'Not given'}` });
  if (error) return { status: 'error', message: 'We couldn’t send that. Please try again.' };
  const { data: p } = await supabaseAdmin().from('partners').select('owner_id').eq('id', b.partner_id).maybeSingle();
  if (p) await notify(p.owner_id, 'booking', `Cancellation requested for ${b.reference}`, '/partner/bookings');
  alertTeam(subject, `${b.listing_title}\nReason: ${reason || 'Not given'}\n\nApply the trip's cancellation policy and refund from ${link('/admin/bookings')}`, v.email ?? undefined);
  return { status: 'ok', message: 'Cancellation requested. We’ll apply the trip’s cancellation policy, confirm any refund by email, and update this page. Your booking stays confirmed until then.' };
}
