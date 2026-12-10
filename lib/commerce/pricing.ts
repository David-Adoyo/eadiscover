/** Partner price tiers and day-by-day routes. Pure functions, shared by forms, pages and bookings. */

export type PriceTier = {
  /** Shown to travellers, e.g. "High season" or "Green season". */
  label: string;
  /** Months 1–12 this price applies to. Empty means all year. */
  months: number[];
  /** Group size this price applies to (people travelling together). */
  min: number;
  max: number | null;
  /** Per person, in minor units. Includes `park`. */
  price: number;
  /** Per person park/conservation fees, permits and government taxes (pass-through, no commission). */
  park: number;
};

export type RouteStop = {
  /** First and last day at this stop (1-based). */
  d1: number;
  d2: number | null;
  /** Our destination key, e.g. "kenya/maasai-mara", when the stop is one of our guides. */
  place: string | null;
  /** Free-text place name when it isn't one of ours (or to refine it, e.g. "Olare Motorogi Conservancy"). */
  name: string;
  title: string;
  body: string;
  stay: string;
  meals: string;
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const int = (v: unknown, lo: number, hi: number) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isInteger(n) && n >= lo && n <= hi ? n : null;
};
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Validate tiers from an untrusted form. Returns an error message or the clean list. */
export function parseTiers(raw: unknown): { tiers: PriceTier[] } | { error: string } {
  if (!Array.isArray(raw)) return { tiers: [] };
  if (raw.length > 24) return { error: 'Use at most 24 price rows.' };
  const tiers: PriceTier[] = [];
  for (const [i, r] of raw.entries()) {
    const row = r as Record<string, unknown>;
    const n = i + 1;
    const price = int(row.price, 1, 10_000_000_00), park = int(row.park ?? 0, 0, 10_000_000_00);
    const min = int(row.min ?? 1, 1, 500), max = row.max === null || row.max === '' || row.max === undefined ? null : int(row.max, 1, 500);
    const months = Array.isArray(row.months) ? [...new Set(row.months.map((m) => int(m, 1, 12)).filter((m): m is number => m != null))].sort((a, b) => a - b) : [];
    if (price == null) return { error: `Price row ${n}: add a price per person.` };
    if (park == null || park > price) return { error: `Price row ${n}: park fees can’t be more than the price.` };
    if (min == null || (row.max !== null && row.max !== '' && row.max !== undefined && max == null)) return { error: `Price row ${n}: group sizes must be between 1 and 500.` };
    if (max != null && max < min) return { error: `Price row ${n}: the largest group must be at least the smallest.` };
    tiers.push({ label: text(row.label, 60) || (months.length ? months.map((m) => MONTHS[m - 1]).join(', ') : 'All year'), months, min, max, price, park });
  }
  return { tiers };
}

/** Validate a route from an untrusted form. `known` lists our destination keys. */
export function parseRoute(raw: unknown, known: Set<string>): { stops: RouteStop[] } | { error: string } {
  if (!Array.isArray(raw)) return { stops: [] };
  if (raw.length > 60) return { error: 'Use at most 60 route stops.' };
  const stops: RouteStop[] = [];
  for (const [i, r] of raw.entries()) {
    const row = r as Record<string, unknown>;
    const n = i + 1;
    const d1 = int(row.d1, 1, 60), d2 = row.d2 === null || row.d2 === '' || row.d2 === undefined ? null : int(row.d2, 1, 60);
    const place = typeof row.place === 'string' && known.has(row.place) ? row.place : null;
    const name = text(row.name, 120), title = text(row.title, 140);
    if (d1 == null) return { error: `Route stop ${n}: add the day it starts (1–60).` };
    if (d2 != null && d2 < d1) return { error: `Route stop ${n}: the last day must be on or after the first.` };
    if (!place && !name) return { error: `Route stop ${n}: choose a destination or type the place name.` };
    stops.push({ d1, d2: d2 === d1 ? null : d2, place, name, title, body: text(row.body, 2000), stay: text(row.stay, 160), meals: text(row.meals, 80) });
  }
  stops.sort((a, b) => a.d1 - b.d1);
  return { stops };
}

/** Number of days the route covers. */
export const routeDays = (stops: RouteStop[]) => stops.reduce((m, s) => Math.max(m, s.d2 ?? s.d1), 0) || null;

/** Our destination keys on a route, in order, without repeats. */
export const routePlaces = (stops: RouteStop[], extra?: string | null) =>
  [...new Set([...(extra ? [extra] : []), ...stops.map((s) => s.place).filter((p): p is string => !!p)])];

const fits = (t: PriceTier, month: number | null, pax: number | null) =>
  (month == null || !t.months.length || t.months.includes(month)) && (pax == null || (pax >= t.min && (t.max == null || pax <= t.max)));

/**
 * The price for a month and group size. When several rows fit, the one written for the
 * narrowest season and group wins (a "July–Oct, 2 people" row beats an "All year" row).
 */
export function pickTier(tiers: PriceTier[], month: number | null, pax: number | null): PriceTier | null {
  const ok = tiers.filter((t) => fits(t, month, pax));
  if (!ok.length) return null;
  const width = (t: PriceTier) => (t.months.length || 12) * 1000 + ((t.max ?? 500) - t.min);
  return ok.reduce((best, t) => (width(t) < width(best) ? t : best));
}

/** The lowest per-person price, for cards and "from" labels. */
export const lowestTier = (tiers: PriceTier[]) => (tiers.length ? tiers.reduce((a, b) => (b.price < a.price ? b : a)) : null);

export const groupLabel = (t: Pick<PriceTier, 'min' | 'max'>) =>
  t.max == null ? (t.min <= 1 ? 'Any group' : `${t.min}+ people`) : t.min === t.max ? `${t.min} ${t.min === 1 ? 'person' : 'people'}` : `${t.min}–${t.max} people`;

/** "Jan–Mar, Jul–Oct" from [1,2,3,7,8,9,10]. */
export function monthsLabel(months: number[]) {
  if (!months.length || months.length === 12) return 'All year';
  const runs: [number, number][] = [];
  for (const m of months) { const last = runs.at(-1); if (last && m === last[1] + 1) last[1] = m; else runs.push([m, m]); }
  return runs.map(([a, b]) => (a === b ? MONTHS[a - 1] : `${MONTHS[a - 1]}–${MONTHS[b - 1]}`)).join(', ');
}
