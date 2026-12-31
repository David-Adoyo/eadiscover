/** Marketplace analytics from real rows only (2027 master plan, section 8). Pure, so it is unit-tested. */
export type BRow = { status: string; gross_minor: number; commission_minor: number; currency: string; partner: string; market: string; is_test: boolean };
export type ERow = { kind: string; topic: string; status: string | null; market: string | null };

const PAID = new Set(['confirmed', 'completed']);
type Money = Record<string, number>;
const add = (m: Money, c: string, v: number) => { m[c] = (m[c] ?? 0) + v; };

export function summarise(bookings: BRow[], enquiries: ERow[], includeTest: boolean) {
  const b = bookings.filter((x) => includeTest || !x.is_test);
  const paid = b.filter((x) => PAID.has(x.status));
  const gbv: Money = {}, commission: Money = {};
  const partners = new Map<string, { bookings: number; gbv: Money }>();
  const markets = new Map<string, { enquiries: number; bookings: number }>();
  for (const x of paid) {
    add(gbv, x.currency, x.gross_minor); add(commission, x.currency, x.commission_minor);
    const p = partners.get(x.partner) ?? { bookings: 0, gbv: {} }; p.bookings += 1; add(p.gbv, x.currency, x.gross_minor); partners.set(x.partner, p);
    const m = markets.get(x.market) ?? { enquiries: 0, bookings: 0 }; m.bookings += 1; markets.set(x.market, m);
  }
  const trip = enquiries.filter((e) => e.kind === 'enquiry');
  for (const e of trip) for (const k of (e.market ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = markets.get(k) ?? { enquiries: 0, bookings: 0 }; m.enquiries += 1; markets.set(k, m);
  }
  const converted = trip.filter((e) => e.status === 'converted').length;
  const sources = new Map<string, number>();
  for (const e of enquiries) sources.set(e.topic, (sources.get(e.topic) ?? 0) + 1);
  return {
    enquiries: trip.length, signups: enquiries.filter((e) => e.kind !== 'enquiry').length,
    converted, conversion: trip.length ? converted / trip.length : null,
    bookings: b.length, paidBookings: paid.length,
    cancelled: b.filter((x) => ['cancelled', 'refunded'].includes(x.status)).length,
    gbv, commission,
    partners: [...partners.entries()].map(([name, v]) => ({ name, ...v })).sort((a, c) => c.bookings - a.bookings),
    markets: [...markets.entries()].map(([key, v]) => ({ key, ...v })).sort((a, c) => c.enquiries + c.bookings - (a.enquiries + a.bookings)),
    sources: [...sources.entries()].map(([topic, n]) => ({ topic, n })).sort((a, c) => c.n - a.n).slice(0, 10),
  };
}
