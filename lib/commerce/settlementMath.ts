/** What a partner is owed for a booking, and payout totals per partner and currency. Pure, so it is unit-tested. */
export type SettleBooking = { partnerId: string; partner: string; reference: string; status: string; currency: string; grossMinor: number; commissionMinor: number; processingFeeMinor: number; refundedMinor: number; reversedMinor: number; isTest: boolean };
const PAYABLE = new Set(['confirmed', 'completed', 'partially_refunded', 'refunded']);

/** Paid by the traveller, less refunds, less net commission (after reversals), less any processing fee the partner bears. */
export function partnerPayable(b: SettleBooking): number {
  if (!PAYABLE.has(b.status)) return 0;
  const v = b.grossMinor - b.refundedMinor - (b.commissionMinor - b.reversedMinor) - b.processingFeeMinor;
  return Math.max(0, v);
}

export type SettlementLine = { partnerId: string; partner: string; currency: string; bookings: number; payableMinor: number; references: string[]; isTest: boolean };
export function settlementLines(rows: SettleBooking[]): SettlementLine[] {
  const m = new Map<string, SettlementLine>();
  for (const b of rows) {
    if (!PAYABLE.has(b.status)) continue;
    const k = `${b.partnerId}:${b.currency}`;
    const l = m.get(k) ?? { partnerId: b.partnerId, partner: b.partner, currency: b.currency, bookings: 0, payableMinor: 0, references: [], isTest: false };
    l.bookings++; l.payableMinor += partnerPayable(b); l.references.push(b.reference); l.isTest = l.isTest || b.isTest;
    m.set(k, l);
  }
  return [...m.values()].sort((a, b) => a.partner.localeCompare(b.partner) || a.currency.localeCompare(b.currency));
}

/** First and last day of a YYYY-MM month. */
export function monthRange(ym: string): { start: string; end: string } | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) return null;
  const [y, mo] = ym.split('-').map(Number) as [number, number];
  const end = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return { start: `${ym}-01`, end: `${ym}-${String(end).padStart(2, '0')}` };
}
