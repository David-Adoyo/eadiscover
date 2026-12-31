import 'server-only';
import { alertTeam, emailUser, link } from '@/lib/email';
import { pickTier, type PriceTier } from './pricing';
import { randomBytes } from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, notify } from '@/lib/guard';
import { provider, type PaymentEvent } from '@/lib/payments';
import { quote, refundAdjustment } from './commission';
import { rateFor } from './server';

const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newReference = () => `EAD-${Array.from(randomBytes(8), (b) => ALPH[b % ALPH.length]).join('')}`;

const HOLD_INSTANT_MIN = 30;
const HOLD_REQUEST_H = 48;

type Traveller = { id: string; email: string; name: string };

/**
 * Create a booking for a published listing from a verified partner. The price
 * split and commission rate are locked into the booking row now (rule 2).
 * Instant bookings reserve seats immediately; requests wait for the partner.
 */
export async function createBooking(t: Traveller, input: { listingId: string; availabilityId: string | null; startDate: string | null; travellers: number; message: string | null }) {
  const db = supabaseAdmin();
  const { data: l } = await db.from('listings').select('id, title, partner_id, booking_mode, product_type, from_price_minor, pass_through_minor, price_tiers, currency, capacity, status, is_demo, deleted_at, partners!inner(id, status, owner_id, founding_partner_until)').eq('id', input.listingId).maybeSingle();
  const partner = l?.partners as unknown as { id: string; status: string; owner_id: string; founding_partner_until: string | null } | undefined;
  if (!l || !partner || l.status !== 'published' || l.deleted_at || l.is_demo || partner.status !== 'verified') return { error: 'This listing isn’t bookable right now.' } as const;
  if (l.booking_mode === 'enquire') return { error: 'This listing takes enquiries only.' } as const;
  if (partner.owner_id === t.id) return { error: 'You can’t book your own listing.' } as const;
  if (l.capacity && input.travellers > l.capacity) return { error: `The maximum group size is ${l.capacity}.` } as const;

  let unit = l.from_price_minor as number | null, unitPass = l.pass_through_minor as number, startDate = input.startDate;
  let availability: { id: string; seats: number; start_date: string; price_minor?: number | null } | null = null;
  if (input.availabilityId) {
    const { data: a } = await db.from('availability').select('id, seats, start_date, price_minor, pass_through_minor').eq('id', input.availabilityId).eq('listing_id', l.id).maybeSingle();
    if (!a || a.start_date < new Date().toISOString().slice(0, 10)) return { error: 'That date is no longer available.' } as const;
    if (a.seats < input.travellers) return { error: `Only ${a.seats} place${a.seats === 1 ? '' : 's'} left on that date.` } as const;
    availability = a; startDate = a.start_date;
    if (a.price_minor != null) unit = a.price_minor;
    if (a.pass_through_minor != null) unitPass = a.pass_through_minor;
  } else if (l.booking_mode === 'instant') return { error: 'Choose one of the open dates.' } as const;
  // Season and group-size prices, unless the partner set a price on the chosen date itself.
  const tiers = (l.price_tiers ?? []) as PriceTier[];
  if (tiers.length && !(availability && availability.price_minor != null)) {
    if (!startDate) return { error: 'Choose a start date so we can price your trip.' } as const;
    const t = pickTier(tiers, Number(startDate.slice(5, 7)), input.travellers);
    if (!t) return { error: 'There’s no price for that month and group size. Send the partner an enquiry instead.' } as const;
    unit = t.price; unitPass = t.park;
  }
  if (unit == null) return { error: 'This listing has no price yet.' } as const;

  const r = await rateFor({ productType: l.product_type, partnerId: partner.id, listingId: l.id, foundingUntil: partner.founding_partner_until });
  const q = quote(unit * input.travellers, unitPass * input.travellers, r.rateBps, { policy: r.settings.processing_fee_policy, bps: r.settings.processing_fee_bps });

  if (availability && l.booking_mode === 'instant') {
    // Optimistic seat reservation: only succeeds if nobody else took seats in between.
    const { data: held } = await db.from('availability').update({ seats: availability.seats - input.travellers }).eq('id', availability.id).eq('seats', availability.seats).select('id');
    if (!held?.length) return { error: 'Those places were just taken. Please choose again.' } as const;
  }

  const instant = l.booking_mode === 'instant';
  const reference = newReference();
  const { data: b, error } = await db.from('bookings').insert({
    reference, traveller_id: t.id, traveller_email: t.email, traveller_name: t.name, listing_id: l.id, listing_title: l.title, partner_id: partner.id,
    availability_id: availability?.id ?? null, mode: l.booking_mode, status: instant ? 'awaiting_payment' : 'requested', start_date: startDate,
    travellers: input.travellers, message: input.message, currency: l.currency,
    gross_minor: q.grossMinor, pass_through_minor: q.passThroughMinor, commissionable_minor: q.commissionableMinor, commission_rate_bps: q.commissionRateBps,
    commission_rule_id: r.ruleId, commission_minor: q.commissionMinor, processing_fee_policy: q.processingFeePolicy, processing_fee_minor: q.processingFeeMinor, partner_net_minor: q.partnerNetMinor,
    hold_expires_at: new Date(Date.now() + (instant ? HOLD_INSTANT_MIN * 60_000 : HOLD_REQUEST_H * 3_600_000)).toISOString(), is_test: !provider().live,
  }).select('id, reference').single();
  if (error || !b) {
    if (availability && instant) await db.from('availability').update({ seats: availability.seats }).eq('id', availability.id);
    return { error: 'We couldn’t create the booking. Please try again.' } as const;
  }
  const items = [{ booking_id: b.id, label: `${l.title} × ${input.travellers}`, amount_minor: q.commissionableMinor, commissionable: true }];
  if (q.passThroughMinor) items.push({ booking_id: b.id, label: 'Park fees, permits and government taxes', amount_minor: q.passThroughMinor, commissionable: false });
  await db.from('booking_items').insert(items);
  await audit(t.id, 'create', 'bookings', b.id, { mode: l.booking_mode });
  await notify(partner.owner_id, 'booking', instant ? `New booking ${reference} awaiting payment` : `New booking request ${reference}`, '/partner/bookings');
  const what = `${l.title}\n${input.travellers} traveller${input.travellers === 1 ? '' : 's'}${startDate ? `, starting ${startDate}` : ''}`;
  emailUser(partner.owner_id, instant ? `New booking ${reference}` : `Booking request ${reference}: please reply within 48 hours`, `${instant ? 'A traveller has booked and is paying now.' : 'A traveller has asked to book. Please accept or decline within 48 hours.'}\n\n${what}\n\nOpen it: ${link('/partner/bookings')}`, { kicker: instant ? 'New booking' : 'Booking request', title: instant ? 'You have a' : 'Please', accent: instant ? 'booking.' : 'reply.' });
  alertTeam(`Booking ${reference}`, `${instant ? 'Instant booking' : 'Booking request'} for ${what}\n\n${link('/admin/bookings')}`);
  return { reference: b.reference } as const;
}

async function releaseSeats(b: { availability_id: string | null; travellers: number; mode: string; status: string }) {
  if (!b.availability_id) return;
  // Seats were taken at booking for instant, or when the partner accepted a request.
  if (b.mode !== 'instant' && b.status === 'requested') return;
  const db = supabaseAdmin();
  // Compare-and-swap, retried: never lose or double-count seats when two releases or bookings race.
  for (let i = 0; i < 6; i++) {
    const { data: a } = await db.from('availability').select('seats').eq('id', b.availability_id).maybeSingle();
    if (!a) return;
    const { data: done } = await db.from('availability').update({ seats: a.seats + b.travellers }).eq('id', b.availability_id).eq('seats', a.seats).select('id');
    if (done?.length) return;
  }
}

/** Partner accepts or declines a request. Accepting holds the seats and asks the traveller to pay within 48 hours. */
export async function decideRequest(actorId: string, bookingId: string, accept: boolean) {
  const db = supabaseAdmin();
  const { data: b } = await db.from('bookings').select('*, partners!inner(owner_id)').eq('id', bookingId).maybeSingle();
  if (!b || (b.partners as unknown as { owner_id: string }).owner_id !== actorId || b.status !== 'requested') return false;
  if (accept && b.availability_id) {
    const { data: a } = await db.from('availability').select('seats').eq('id', b.availability_id).maybeSingle();
    if (!a || a.seats < b.travellers) return false;
    const { data: held } = await db.from('availability').update({ seats: a.seats - b.travellers }).eq('id', b.availability_id).eq('seats', a.seats).select('id');
    if (!held?.length) return false;
  }
  await db.from('bookings').update({ status: accept ? 'awaiting_payment' : 'declined', decided_at: new Date().toISOString(), hold_expires_at: accept ? new Date(Date.now() + HOLD_REQUEST_H * 3_600_000).toISOString() : null }).eq('id', bookingId).eq('status', 'requested');
  await audit(actorId, accept ? 'accept' : 'decline', 'bookings', bookingId);
  await notify(b.traveller_id, 'booking', accept ? `${b.listing_title}: accepted. Pay to confirm.` : `${b.listing_title}: the partner can’t take this booking`, `/account/bookings/${b.reference}`);
  return true;
}

/** Expire unpaid holds and give the seats back. Called lazily when bookings are read. */
export async function expireHolds() {
  const db = supabaseAdmin();
  const { data } = await db.from('bookings').select('id, availability_id, travellers, mode, status').in('status', ['awaiting_payment', 'requested']).lt('hold_expires_at', new Date().toISOString()).limit(50);
  for (const b of data ?? []) {
    const { data: done } = await db.from('bookings').update({ status: 'expired' }).eq('id', b.id).eq('status', b.status).select('id');
    if (done?.length) await releaseSeats(b);
  }
}

export async function startPayment(travellerId: string, reference: string) {
  const db = supabaseAdmin();
  const { data: b } = await db.from('bookings').select('id, reference, status, gross_minor, currency, traveller_id, hold_expires_at').eq('reference', reference).maybeSingle();
  if (!b || b.traveller_id !== travellerId || b.status !== 'awaiting_payment') return null;
  if (b.hold_expires_at && b.hold_expires_at < new Date().toISOString()) return null;
  const p = provider();
  const { data: pay } = await db.from('payments').insert({ booking_id: b.id, provider: p.name, provider_ref: `pending_${b.id}_${Date.now()}`, status: 'pending', amount_minor: b.gross_minor, currency: b.currency, is_test: !p.live }).select('id').single();
  if (!pay) return null;
  const c = await p.createCheckout({ paymentId: pay.id, amountMinor: b.gross_minor, currency: b.currency, reference: b.reference });
  await db.from('payments').update({ provider_ref: c.providerRef }).eq('id', pay.id);
  return c.url;
}

/** Apply a verified provider event exactly once. Replays are rejected by webhook_events' primary key. */
export async function applyPaymentEvent(e: PaymentEvent, providerName: string) {
  const db = supabaseAdmin();
  const { error: dup } = await db.from('webhook_events').insert({ id: `${providerName}:${e.id}`, provider: providerName, type: e.type, payload: e });
  if (dup) return { duplicate: true };
  const { data: pay } = await db.from('payments').select('id, booking_id, status, amount_minor, currency').eq('provider', providerName).eq('provider_ref', e.paymentRef).maybeSingle();
  if (!pay) return { ignored: 'unknown payment' };
  if (e.amountMinor !== pay.amount_minor || e.currency !== pay.currency) return { ignored: 'amount mismatch' };
  if (e.type === 'payment.failed') { await db.from('payments').update({ status: 'failed' }).eq('id', pay.id).eq('status', 'pending'); return { ok: true }; }
  if (e.type !== 'payment.succeeded' || pay.status !== 'pending') return { ok: true };
  await db.from('payments').update({ status: 'succeeded' }).eq('id', pay.id);
  const { data: b } = await db.from('bookings').update({ status: 'confirmed', hold_expires_at: null }).eq('id', pay.booking_id).eq('status', 'awaiting_payment').select('id, reference, partner_id, commission_minor, commission_rate_bps, currency, traveller_id, traveller_email, traveller_name, listing_title, start_date, travellers, gross_minor, is_test, partners!inner(owner_id, name), listings(slug, cancellation_policy)').maybeSingle();
  if (!b) {
    // Paid after the hold expired: refund in full rather than confirm a booking without seats.
    await refundBooking(null, pay.booking_id, 0, 'Payment arrived after the booking hold expired', true);
    return { ok: true, refunded: true };
  }
  await db.from('commission_entries').insert([
    { booking_id: b.id, partner_id: b.partner_id, kind: 'accrued', amount_minor: b.commission_minor, currency: b.currency, rate_bps: b.commission_rate_bps },
    { booking_id: b.id, partner_id: b.partner_id, kind: 'collected', amount_minor: b.commission_minor, currency: b.currency, rate_bps: b.commission_rate_bps, note: 'Collected at source with the traveller payment' },
  ]);
  await notify((b.partners as unknown as { owner_id: string }).owner_id, 'booking', `Booking ${b.reference} is confirmed and paid`, '/partner/bookings');
  await db.from('notifications').insert({ user_id: b.traveller_id, kind: 'booking', title: `${b.listing_title}: confirmed`, href: `/account/bookings/${b.reference}` });
  await sendConfirmation(b as unknown as ConfirmRow).catch(() => {});
  return { ok: true };
}

/**
 * Refund a booking. retainedMinor is the cancellation fee the partner keeps (0 = full refund).
 * Commission is reversed in full or reduced proportionally (rule 6).
 */
export async function refundBooking(actorId: string | null, bookingId: string, retainedMinor: number, reason: string, force = false) {
  const db = supabaseAdmin();
  const { data: b } = await db.from('bookings').select('*').eq('id', bookingId).maybeSingle();
  if (!b) return { error: 'Booking not found' };
  if (!force && !['confirmed', 'completed'].includes(b.status)) return { error: 'Only paid bookings can be refunded' };
  if (retainedMinor < 0 || retainedMinor > b.gross_minor) return { error: 'Retained amount out of range' };
  const { data: pay } = await db.from('payments').select('id, provider_ref').eq('booking_id', b.id).eq('status', 'succeeded').maybeSingle();
  if (!pay) return { error: 'No successful payment to refund' };
  const amount = b.gross_minor - retainedMinor;
  if (amount <= 0) return { error: 'Nothing to refund' };
  const r = await provider().refund({ providerRef: pay.provider_ref, amountMinor: amount });
  await db.from('refunds').insert({ booking_id: b.id, payment_id: pay.id, amount_minor: amount, retained_minor: retainedMinor, reason, status: r.ok ? 'succeeded' : 'failed', created_by: actorId });
  if (!r.ok) return { error: 'The payment provider refused the refund' };
  const adj = refundAdjustment({ grossMinor: b.gross_minor, commissionableMinor: b.commissionable_minor, commissionMinor: b.commission_minor, commissionRateBps: b.commission_rate_bps }, retainedMinor);
  const { data: prior } = await db.from('commission_entries').select('id').eq('booking_id', b.id).eq('kind', 'reversed').limit(1);
  if (adj.reversalMinor !== 0 && !prior?.length && !force) {
    await db.from('commission_entries').insert({ booking_id: b.id, partner_id: b.partner_id, kind: 'reversed', amount_minor: adj.reversalMinor, currency: b.currency, rate_bps: b.commission_rate_bps, note: retainedMinor ? `Partial cancellation: partner keeps ${retainedMinor / 100} ${b.currency}` : 'Full refund', created_by: actorId });
  }
  await db.from('bookings').update({ status: retainedMinor ? 'partially_refunded' : 'refunded', cancelled_at: new Date().toISOString() }).eq('id', b.id);
  if (!force) await releaseSeats({ ...b, status: 'confirmed' });
  if (actorId) await audit(actorId, 'refund', 'bookings', b.id, { amount, retained: retainedMinor, reason });
  await notify(b.traveller_id, 'booking', `${b.listing_title}: refund of ${(amount / 100).toFixed(2)} ${b.currency} issued`, `/account/bookings/${b.reference}`);
  return { ok: true };
}

/** Traveller cancels before paying: no money has moved, so seats are simply released. */
export async function cancelUnpaid(travellerId: string, reference: string) {
  const db = supabaseAdmin();
  const { data: b } = await db.from('bookings').select('id, traveller_id, status, availability_id, travellers, mode').eq('reference', reference).maybeSingle();
  if (!b || b.traveller_id !== travellerId || !['requested', 'awaiting_payment'].includes(b.status)) return false;
  const { data: done } = await db.from('bookings').update({ status: 'cancelled', cancelled_at: new Date().toISOString() }).eq('id', b.id).eq('status', b.status).select('id');
  if (done?.length) await releaseSeats(b);
  await audit(travellerId, 'cancel', 'bookings', b.id);
  return true;
}

export async function markCompleted(actorId: string, bookingId: string, asStaff: boolean) {
  const db = supabaseAdmin();
  const { data: b } = await db.from('bookings').select('id, status, start_date, partners!inner(owner_id)').eq('id', bookingId).maybeSingle();
  if (!b || b.status !== 'confirmed') return false;
  if (!asStaff && (b.partners as unknown as { owner_id: string }).owner_id !== actorId) return false;
  if (b.start_date && b.start_date > new Date().toISOString().slice(0, 10)) return false;
  await db.from('bookings').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', b.id).eq('status', 'confirmed');
  await audit(actorId, 'complete', 'bookings', b.id);
  return true;
}

type ConfirmRow = { reference: string; traveller_email: string; traveller_name: string; listing_title: string; start_date: string | null; travellers: number; gross_minor: number; currency: string; is_test: boolean; partners: { name: string }; listings: { slug: string; cancellation_policy: string | null } | null };
/** The booking confirmation a traveller keeps: what, when, who runs it, what was paid, how to cancel. */
async function sendConfirmation(b: ConfirmRow) {
  const { sendLater, link } = await import('@/lib/email');
  const when = b.start_date ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(b.start_date)) : 'to be confirmed with your host';
  const policy = (b.listings?.cancellation_policy ?? '').slice(0, 600);
  sendLater({
    to: b.traveller_email,
    subject: `${b.is_test ? '[Test] ' : ''}Booking confirmed: ${b.listing_title} (${b.reference})`,
    heading: { kicker: 'Booking confirmed', title: b.listing_title },
    text: [
      `Hello ${b.traveller_name.split(' ')[0]},`, '',
      b.is_test ? 'This is a TEST booking: no real money was taken.' : 'Your payment has been received and your booking is confirmed.', '',
      `Booking reference: ${b.reference}`, `Trip: ${b.listing_title}`, `Run by: ${b.partners.name} (verified partner)`, `Starts: ${when}`, `Travellers: ${b.travellers}`,
      `Total paid: ${(b.gross_minor / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })} ${b.currency}`, '',
      policy ? `Cancellation policy (set by ${b.partners.name}):\n${policy}` : 'The trip’s cancellation policy is shown on your booking page.', '',
      `Your booking, messages with your host and receipt: ${link(`/account/bookings/${b.reference}`)}`,
      'Keep all contact with your host on East Africa Discover, so your booking stays protected.',
    ].join('\n'),
  });
}
