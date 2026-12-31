/**
 * Filtering and sorting trips by what a traveller actually needs, on real inventory (price tiers,
 * length, rating, publish date). Pure so it is unit-tested; lib/trips.ts supplies the rows.
 */
import { pickTier, type PriceTier } from './commerce/pricing.ts';

export type SearchRow = {
  fromMinor: number | null; currency: string; days: number | null; publishedAt: string | null;
  tiers: PriceTier[]; stayKind: string | null; rating: { avg: number; count: number } | null; hasPhoto: boolean;
};
export type SearchQuery = { travellers?: number | null; month?: number | null; stay?: string | null };
export const SORTS = [['recommended', 'Recommended'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['duration-asc', 'Shortest first'], ['duration-desc', 'Longest first'], ['rating', 'Highest rated'], ['recent', 'Recently added']] as const;
export type SortKey = (typeof SORTS)[number][0];

/** Keeps trips the partner actually prices for this group size and month (trips without a price table stay: ask them). */
export function matches(t: SearchRow, q: SearchQuery): boolean {
  if (q.stay && t.stayKind !== q.stay) return false;
  if ((q.travellers || q.month) && t.tiers.length) return !!pickTier(t.tiers, q.month ?? null, q.travellers ?? null);
  return true;
}

/** Per-person price for this query, in the trip's own currency, or the from-price. */
export function priceFor(t: SearchRow, q: SearchQuery): number | null {
  const tier = t.tiers.length && (q.travellers || q.month) ? pickTier(t.tiers, q.month ?? null, q.travellers ?? null) : null;
  return tier ? tier.price : t.fromMinor;
}

/** Ratings count only from 3 reviews, so one review cannot top a list. */
const ratingScore = (t: SearchRow) => (t.rating && t.rating.count >= 3 ? t.rating.avg : null);

export function sortRows<T extends SearchRow>(rows: T[], sort: SortKey, q: SearchQuery, toUsd: (minor: number, currency: string) => number | null): T[] {
  const usd = (t: T) => { const p = priceFor(t, q); return p == null ? null : toUsd(p, t.currency); };
  const nullsLast = (x: number | null, y: number | null, dir: 1 | -1) => (x == null ? (y == null ? 0 : 1) : y == null ? -1 : (x - y) * dir);
  const time = (t: T) => (t.publishedAt ? Date.parse(t.publishedAt) : 0);
  const out = [...rows];
  switch (sort) {
    case 'price-asc': return out.sort((a, b) => nullsLast(usd(a), usd(b), 1));
    case 'price-desc': return out.sort((a, b) => nullsLast(usd(a), usd(b), -1));
    case 'duration-asc': return out.sort((a, b) => nullsLast(a.days, b.days, 1));
    case 'duration-desc': return out.sort((a, b) => nullsLast(a.days, b.days, -1));
    case 'rating': return out.sort((a, b) => nullsLast(ratingScore(a), ratingScore(b), -1) || time(b) - time(a));
    case 'recent': return out.sort((a, b) => time(b) - time(a));
    default: {
      // Recommended: complete, well-reviewed listings first. Commission never affects order.
      const score = (t: T) => (ratingScore(t) ?? 3.5) * 2 + (t.hasPhoto ? 1.5 : 0) + (t.tiers.length ? 1 : 0) + (t.fromMinor != null ? 0.5 : 0) + Math.max(0, 1 - (Date.now() - time(t)) / (180 * 864e5));
      return out.sort((a, b) => score(b) - score(a));
    }
  }
}
