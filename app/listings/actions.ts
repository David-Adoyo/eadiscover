'use server';
import { paymentsLive } from '@/lib/payments';
import { redirect } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { createBooking } from '@/lib/commerce/bookings';
import { notifyPartnerOfEnquiry } from '@/lib/messages';
import { audit, rateLimit, str } from '@/lib/guard';
import { findContacts, contactMessage } from '@/lib/contactGuard';
import type { FormResult } from '@/app/account/actions';

export async function bookListing(_p: FormResult, fd: FormData): Promise<FormResult> {
  const slug = str(fd, 'slug', 120);
  const v = await requireViewer(`/listings/${slug}`);
  if (!paymentsLive()) return { status: 'error', message: 'Online booking isn’t open yet. Send the partner an enquiry instead, and they’ll confirm dates and price with you.' };
  if (!(await rateLimit('book', 10, 3600, v.id))) return { status: 'error', message: 'Too many booking attempts. Please try again later.' };
  const travellers = Number(str(fd, 'travellers', 3));
  const name = str(fd, 'name', 120);
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > 100) return { status: 'error', message: 'Choose how many people are travelling.' };
  if (name.length < 2) return { status: 'error', message: 'Add the lead traveller’s name.' };
  const startDate = str(fd, 'start_date', 10) || null;
  if (startDate && (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || startDate < new Date().toISOString().slice(0, 10))) return { status: 'error', message: 'Choose a date from today onwards.' };
  const note = str(fd, 'message', 4000);
  const hits = findContacts(`${name}\n${note}`);
  if (hits.length) { await audit(v.id, 'contact_blocked', 'booking_note', slug, { kinds: [...new Set(hits.map((h) => h.kind))] }); return { status: 'error', message: contactMessage(hits, 'Booking notes') }; }
  const r = await createBooking({ id: v.id, email: v.email, name }, { listingId: str(fd, 'listing_id', 40), availabilityId: str(fd, 'availability_id', 40) || null, startDate, travellers, message: note || null });
  if ('error' in r) return { status: 'error', message: r.error };
  redirect(`/account/bookings/${r.reference}?new=1`);
}

export async function enquireListing(_p: FormResult, fd: FormData): Promise<FormResult> {
  const slug = str(fd, 'slug', 120);
  const v = await requireViewer(`/listings/${slug}`);
  if (!(await rateLimit('enquire', 10, 3600, v.id))) return { status: 'error', message: 'Too many messages. Please try again later.' };
  const message = str(fd, 'message', 4000);
  if (message.length < 20) return { status: 'error', message: 'Tell the partner a little about your plans (at least a sentence).' };
  const name = str(fd, 'name', 120);
  const hits = findContacts(`${name}\n${message}`);
  if (hits.length) { await audit(v.id, 'contact_blocked', 'enquiry', slug, { kinds: [...new Set(hits.map((h) => h.kind))] }); return { status: 'error', message: contactMessage(hits, 'Enquiries') }; }
  const sb = await supabaseServer();
  const { data: l } = await sb.from('listings').select('id, partner_id').eq('slug', slug).eq('status', 'published').maybeSingle();
  if (!l) return { status: 'error', message: 'This listing isn’t available.' };
  const month = Number(str(fd, 'month', 2)) || null, travellers = Number(str(fd, 'travellers', 3)) || null;
  const { data: enq, error } = await sb.from('enquiries').insert({ user_id: v.id, email: v.email, name: name || null, listing_id: l.id, partner_id: l.partner_id, travel_month: month, travellers, message, status: 'new' }).select('id').single();
  if (error) return { status: 'error', message: 'We couldn’t send your enquiry. Please try again.' };
  if (enq) await notifyPartnerOfEnquiry(l.partner_id, enq.id);
  return { status: 'ok', message: 'Sent. The partner will reply in your messages on East Africa Discover, usually within two working days. We’ll email you when they do.' };
}
