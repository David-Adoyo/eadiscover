import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { monthRange, settlementLines, type SettleBooking } from './settlementMath.ts';
export * from './settlementMath.ts';

/** Bookings whose trip starts in the month, with refunds and commission reversals, ready to settle. */
export async function settlementFor(ym: string) {
  const r = monthRange(ym);
  if (!r) return { range: null, lines: [], payouts: [] };
  const db = supabaseAdmin();
  const { data } = await db.from('bookings').select('id, reference, partner_id, status, currency, gross_minor, commission_minor, processing_fee_minor, is_test, partners(name)')
    .gte('start_date', r.start).lte('start_date', r.end).in('status', ['confirmed', 'completed', 'partially_refunded', 'refunded']).limit(5000);
  const ids = (data ?? []).map((b) => b.id);
  const refunded = new Map<string, number>(), reversed = new Map<string, number>();
  if (ids.length) {
    const [{ data: rf }, { data: ce }] = await Promise.all([
      db.from('refunds').select('booking_id, amount_minor').in('booking_id', ids).eq('status', 'succeeded'),
      db.from('commission_entries').select('booking_id, amount_minor').in('booking_id', ids).eq('kind', 'reversed'),
    ]);
    for (const x of rf ?? []) refunded.set(x.booking_id, (refunded.get(x.booking_id) ?? 0) + x.amount_minor);
    for (const x of ce ?? []) reversed.set(x.booking_id!, (reversed.get(x.booking_id!) ?? 0) + Math.abs(x.amount_minor));
  }
  const rows: SettleBooking[] = (data ?? []).map((b) => ({
    partnerId: b.partner_id, partner: (b.partners as unknown as { name: string } | null)?.name ?? '', reference: b.reference, status: b.status, currency: b.currency,
    grossMinor: b.gross_minor, commissionMinor: b.commission_minor, processingFeeMinor: b.processing_fee_minor, refundedMinor: refunded.get(b.id) ?? 0, reversedMinor: reversed.get(b.id) ?? 0, isTest: b.is_test,
  }));
  const { data: payouts } = await db.from('payouts').select('id, partner_id, currency, amount_minor, status, is_test, created_at').eq('period_start', r.start).eq('period_end', r.end);
  return { range: r, lines: settlementLines(rows), payouts: payouts ?? [] };
}
