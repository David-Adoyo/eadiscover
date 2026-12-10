import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const MOMENT_TERMS_VERSION = 'moments-2026-12';
export const MARKETS = ['kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda'];

/** What lets this traveller share: a completed booking without a moment, or a redeemed invitation without one. */
export async function eligibility(userId: string) {
  const db = supabaseAdmin();
  const [{ data: bookings }, { data: invites }, { data: used }] = await Promise.all([
    db.from('bookings').select('reference, listing_title').eq('traveller_id', userId).eq('status', 'completed'),
    db.from('moment_invitations').select('id').eq('used_by', userId).is('revoked_at', null),
    db.from('moments').select('booking_ref, invitation_id').eq('user_id', userId).neq('status', 'withdrawn'),
  ]);
  const usedRefs = new Set((used ?? []).map((m) => m.booking_ref).filter(Boolean));
  const usedInv = new Set((used ?? []).map((m) => m.invitation_id).filter(Boolean));
  return { bookings: (bookings ?? []).filter((b) => !usedRefs.has(b.reference)), invitations: (invites ?? []).filter((i) => !usedInv.has(i.id)) };
}

