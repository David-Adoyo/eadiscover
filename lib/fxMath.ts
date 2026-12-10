/** Pure currency maths, shared by the client store and tests. Rates are units per 1 USD. */
export type RateTable = { rates: Record<string, number> } | null;

/** Convert minor units between currencies; null if a rate is missing. */
export function convert(minor: number, from: string, to: string, r: RateTable) {
  if (from === to) return minor;
  const a = r?.rates[from], b = r?.rates[to];
  return a && b ? (minor / a) * b : null;
}
/** Approximate amounts read better rounded: ≈ KES 412,000, ≈ €1,930. */
export const approx = (minor: number, c: string) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, maximumSignificantDigits: 3 }).format(minor / 100);
