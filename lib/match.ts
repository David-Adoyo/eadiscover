/**
 * Budget matching: rank live trips against what a traveller told us in the trip planner.
 * Pure functions (no database), so they can be tested and reused by /plan and /experiences.
 *
 * Budgets are per person in US dollars, as the planner asks. A trip's price for the
 * traveller's month and group size comes from the partner's own price table (pickTier),
 * converted to dollars with the day's exchange rates.
 */
import { pickTier, type PriceTier } from './commerce/pricing.ts';
import { convert, type RateTable } from './fxMath.ts';

export const BUDGETS = [
  ['u3000', 'Under US$3,000', 0, 3000],
  ['3-6k', 'US$3,000–6,000', 3000, 6000],
  ['6-10k', 'US$6,000–10,000', 6000, 10000],
  ['o10k', 'Over US$10,000', 10000, null],
] as const;
export type BudgetKey = (typeof BUDGETS)[number][0];

/** The planner sends the band's label; filters send its key. Either gives the range in dollars. */
export function budgetRange(v: string | null | undefined): { key: BudgetKey; label: string; min: number; max: number | null } | null {
  const b = BUDGETS.find(([k, l]) => k === v || l === v);
  return b ? { key: b[0], label: b[1], min: b[2], max: b[3] } : null;
}

export const LENGTH_BANDS: Record<string, [number, number]> = {
  'Up to a week': [1, 7], '1–2 weeks': [7, 14], '2–3 weeks': [14, 21], 'More than 3 weeks': [21, 60],
};

export type MatchRequest = {
  markets: string[];
  /** A destination key such as "kenya/maasai-mara", if they came from a place page. */
  place?: string | null;
  /** 1–12, or null for flexible. */
  month: number | null;
  length?: string | null;
  adults: number;
  children: number;
  budget?: string | null;
  interests?: string[];
};

export type MatchListing = {
  slug: string;
  market: string;
  places: string[];
  days: number | null;
  tiers: PriceTier[];
  currency: string;
  category: string | null;
};

export type Fit = 'within' | 'near' | 'unknown';
export type Match = {
  slug: string;
  score: number;
  fit: Fit;
  /** Per person and for the whole group, in the partner's currency (minor units). */
  perPerson: number;
  total: number;
  pax: number;
  /** Per person in US dollars, when rates are available. */
  perPersonUsd: number | null;
  priceFor: string;
  reasons: string[];
};

/** How far over the top of their budget a trip may be and still be shown (as "a little over"). */
const NEAR = 0.15;

export function scoreTrip(l: MatchListing, r: MatchRequest, rates: RateTable): Match | null {
  const pax = Math.max(1, (r.adults || 0) + (r.children || 0));
  const reasons: string[] = [];
  let score = 0;

  // Where: a trip has to be somewhere they chose (when they chose at all).
  const placeHit = !!r.place && l.places.includes(r.place);
  const marketHit = r.markets.includes(l.market) || l.places.some((p) => r.markets.includes(p.split('/')[0] ?? ''));
  if (r.markets.length && !marketHit && !placeHit) return null;
  if (placeHit) { score += 25; reasons.push('Visits the place you chose'); }
  else if (marketHit) { score += 15; reasons.push('In a country you chose'); }

  // Price for their month and group. If nothing is priced for their month, fall back to any month.
  let tier = pickTier(l.tiers, r.month, pax);
  let monthPriced = !!tier;
  if (!tier) { tier = pickTier(l.tiers, null, pax); monthPriced = false; }
  if (!tier) return null; // not offered for a group this size
  if (r.month) {
    if (monthPriced && tier.months.length && tier.months.length < 12) { score += 10; reasons.push('Priced for your month'); }
    else if (monthPriced) score += 6;
    else score -= 5;
  }

  const usd = convert(tier.price, l.currency, 'USD', rates);
  const perPersonUsd = usd == null ? null : usd / 100;
  const b = budgetRange(r.budget);
  let fit: Fit = 'unknown';
  if (b && perPersonUsd != null) {
    if (b.max != null && perPersonUsd > b.max * (1 + NEAR)) return null;
    if (b.max == null || perPersonUsd <= b.max) {
      fit = 'within'; score += 40; reasons.unshift('Within your budget');
      // Prefer trips that use the budget sensibly over ones far below it.
      if (perPersonUsd >= b.min) score += 5;
    } else { fit = 'near'; score += 18; reasons.unshift('A little over your budget'); }
  } else if (b) {
    score += 10; // budget given but no exchange rate to compare with
  }

  // Length.
  const band = r.length ? LENGTH_BANDS[r.length] : undefined;
  if (band && l.days) {
    if (l.days >= band[0] && l.days <= band[1]) { score += 10; reasons.push(`${l.days} days, the length you want`); }
    else if (l.days < band[0]) score += 2;
  }

  if (l.category && r.interests?.includes(l.category)) { score += 6; reasons.push('Matches an interest'); }

  return {
    slug: l.slug, score, fit, perPerson: tier.price, total: tier.price * pax, pax, perPersonUsd,
    priceFor: tier.label || 'Price', reasons,
  };
}

/** Best matches first; within budget beats near; ties go to the lower price. */
export function rankTrips(list: MatchListing[], r: MatchRequest, rates: RateTable, limit = 6): Match[] {
  return list
    .map((l) => scoreTrip(l, r, rates))
    .filter((m): m is Match => !!m)
    .sort((a, b) => b.score - a.score || (a.perPersonUsd ?? Infinity) - (b.perPersonUsd ?? Infinity))
    .slice(0, limit);
}

/** For the /experiences budget filter: is a "from" price inside the band (in dollars)? */
export function fromPriceInBand(fromMinor: number | null, currency: string, band: BudgetKey, rates: RateTable) {
  const b = budgetRange(band);
  if (!b || fromMinor == null) return false;
  const usd = convert(fromMinor, currency, 'USD', rates);
  if (usd == null) return false;
  const v = usd / 100;
  return v >= b.min && (b.max == null || v <= b.max);
}
