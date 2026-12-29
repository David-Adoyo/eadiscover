import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { totalsByCurrency, type FinanceFilter, type FinanceRow, type Totals } from './financeMath.ts';
export * from './financeMath.ts';

export async function financeReport(f: FinanceFilter): Promise<{ rows: FinanceRow[]; totals: Totals[] }> {
  const db = supabaseAdmin();
  let q = db.from('bookings').select('id, reference, created_at, status, currency, gross_minor, pass_through_minor, commission_minor, commission_rate_bps, processing_fee_minor, partner_net_minor, listing_title, is_test, partners(name), listings(product_type)')
    .order('created_at', { ascending: false }).limit(5000);
  if (f.from) q = q.gte('created_at', `${f.from}T00:00:00Z`);
  if (f.to) q = q.lte('created_at', `${f.to}T23:59:59Z`);
  if (f.currency) q = q.eq('currency', f.currency);
  if (!f.includeTest) q = q.eq('is_test', false);
  const { data } = await q;
  const list = (data ?? []).filter((b) => !f.type || (b.listings as unknown as { product_type?: string } | null)?.product_type === f.type);
  const ids = list.map((b) => b.id);
  const refunds = new Map<string, number>();
  if (ids.length) {
    const { data: rf } = await db.from('refunds').select('booking_id, amount_minor').in('booking_id', ids).eq('status', 'succeeded');
    for (const r of rf ?? []) refunds.set(r.booking_id, (refunds.get(r.booking_id) ?? 0) + r.amount_minor);
  }
  const rows: FinanceRow[] = list.map((b) => ({
    reference: b.reference, created: b.created_at, status: b.status, type: (b.listings as unknown as { product_type?: string } | null)?.product_type ?? '',
    partner: (b.partners as unknown as { name?: string } | null)?.name ?? '', listing: b.listing_title, currency: b.currency,
    gross: b.gross_minor, passThrough: b.pass_through_minor, commission: b.commission_minor, rateBps: b.commission_rate_bps,
    processingFee: b.processing_fee_minor, partnerNet: b.partner_net_minor, refunded: refunds.get(b.id) ?? 0, test: b.is_test,
  }));
  return { rows, totals: totalsByCurrency(rows) };
}

