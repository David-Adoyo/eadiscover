'use server';
import { revalidatePath } from 'next/cache';
import { requireStaff, requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, notify, rateLimit, str } from '@/lib/guard';
import { contactMessage, findContacts } from '@/lib/contactGuard';
import { requirePartner } from '@/lib/partner';
import type { FormResult } from '@/app/account/actions';

const missing = (e: { code?: string } | null) => !!e && (e.code === '42P01' || e.code === 'PGRST205');

/** A traveller reviews a completed booking. The database checks eligibility again (reviews_guard). */
export async function submitReview(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireViewer('/account/bookings');
  if (!(await rateLimit('review', 5, 3600, v.id))) return { status: 'error', message: 'Too many attempts. Please try again later.' };
  const ref = str(fd, 'ref', 20);
  const rating = Number(str(fd, 'rating', 1));
  const title = str(fd, 'title', 120), body = str(fd, 'body', 3000), name = str(fd, 'display_name', 60);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { status: 'error', message: 'Choose a rating from 1 to 5.' };
  if (body.length < 20) return { status: 'error', message: 'Tell other travellers a little more (at least 20 characters).' };
  if (!name) return { status: 'error', message: 'Add the name to show with your review, for example “Amara, UK”.' };
  const hits = findContacts(`${title}\n${body}\n${name}`);
  if (hits.length) return { status: 'error', message: contactMessage(hits, 'Reviews') };
  const sb = await supabaseServer();
  const { data: b } = await sb.from('bookings').select('id, status, partner_id, listing_title, partners(owner_id)').eq('reference', ref).eq('traveller_id', v.id).maybeSingle();
  if (!b || b.status !== 'completed') return { status: 'error', message: 'You can review a trip once it’s completed.' };
  const { error } = await sb.from('reviews').insert({ booking_id: b.id, traveller_id: v.id, listing_id: '00000000-0000-0000-0000-000000000000', partner_id: b.partner_id, rating, title: title || null, body, display_name: name });
  if (missing(error)) return { status: 'error', message: 'Reviews open soon. Thank you for wanting to share.' };
  if (error?.code === '23505') return { status: 'error', message: 'You’ve already reviewed this trip.' };
  if (error) return { status: 'error', message: 'We couldn’t save your review. Please try again.' };
  await audit(v.id, 'review_submitted', 'bookings', b.id, { rating });
  revalidatePath(`/account/bookings/${ref}`);
  return { status: 'ok', message: 'Thank you. Your review will appear once our team has checked it, usually within a few days.' };
}

/** Staff publish or reject a review. */
export async function moderateReview(fd: FormData) {
  const v = await requireStaff('reviews');
  const id = str(fd, 'id', 40), to = str(fd, 'to', 12), note = str(fd, 'note', 500) || null;
  if (!['published', 'rejected'].includes(to)) return;
  const db = supabaseAdmin();
  const { data: r } = await db.from('reviews').update({ status: to, moderation_note: note, published_at: to === 'published' ? new Date().toISOString() : null }).eq('id', id).select('traveller_id, partner_id, listing_id, partners(owner_id), listings(slug, title)').maybeSingle();
  if (!r) return;
  await audit(v.id, `review_${to}`, 'reviews', id, note ? { note } : {});
  const l = r.listings as unknown as { slug: string; title: string } | null;
  await notify(r.traveller_id, 'review', to === 'published' ? `Your review of “${l?.title}” is live` : `Your review of “${l?.title}” wasn’t published`, l ? `/listings/${l.slug}` : undefined);
  if (to === 'published') await notify((r.partners as unknown as { owner_id: string }).owner_id, 'listing', `New review on “${l?.title}”`, '/partner/reviews');
  revalidatePath('/admin/reviews');
  if (l) revalidatePath(`/listings/${l.slug}`);
}

/** A partner replies once, publicly, to a published review of their own listing. */
export async function replyToReview(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { viewer, partner } = await requirePartner();
  const id = str(fd, 'id', 40), reply = str(fd, 'reply', 1500);
  if (reply.length < 5) return { status: 'error', message: 'Write a short reply.' };
  const hits = findContacts(reply);
  if (hits.length) return { status: 'error', message: contactMessage(hits, 'Replies') };
  const db = supabaseAdmin();
  const { data, error } = await db.from('reviews').update({ partner_reply: reply, partner_replied_at: new Date().toISOString() })
    .eq('id', id).eq('partner_id', partner.id).eq('status', 'published').is('partner_reply', null).select('id').maybeSingle();
  if (error || !data) return { status: 'error', message: 'You can reply once to each published review.' };
  await audit(viewer.id, 'review_reply', 'reviews', id);
  revalidatePath('/partner/reviews');
  return { status: 'ok', message: 'Reply published.' };
}
