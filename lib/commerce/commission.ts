/**
 * Commission engine (masterplan Section 10.1). Pure functions, no I/O, so the
 * rules can be tested exactly. Amounts are integer minor units (cents);
 * rates are basis points (1200 = 12%). Rounding is half-up to the minor unit.
 */

export type ProductType = 'safari' | 'stay' | 'day' | 'celebration' | 'transport' | 'guide';
export type FeePolicy = 'absorbed' | 'passed_to_partner';

export type Rule = {
  id: number;
  scope: 'default' | 'partner' | 'listing';
  productType?: ProductType | null;
  partnerId?: string | null;
  listingId?: string | null;
  phase: 'launch' | 'target' | 'override';
  rateBps: number;
  effectiveFrom: string; // YYYY-MM-DD
  effectiveTo?: string | null;
};

export type RateContext = {
  productType: ProductType;
  partnerId: string;
  listingId: string;
  on: string; // booking date, YYYY-MM-DD
  launchPeriodEnds?: string | null; // after this date the 'target' default applies
  foundingUntil?: string | null; // partner's founding-partner end date
  foundingRateBps?: number;
};

const active = (r: Rule, on: string) => r.effectiveFrom <= on && (!r.effectiveTo || on < r.effectiveTo);
const latest = (rs: Rule[]) => rs.sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? 1 : a.effectiveFrom > b.effectiveFrom ? -1 : b.id - a.id))[0];

/**
 * Pick the rate for a booking. Precedence: listing override, partner override,
 * founding-partner rate (until it expires), then the default for the product
 * type in the current phase (launch, or target once the launch period ends).
 */
export function resolveRate(rules: Rule[], c: RateContext): { rateBps: number; ruleId: number | null; source: string } {
  const live = rules.filter((r) => active(r, c.on));
  const listing = latest(live.filter((r) => r.scope === 'listing' && r.listingId === c.listingId));
  if (listing) return { rateBps: listing.rateBps, ruleId: listing.id, source: 'listing override' };
  const partner = latest(live.filter((r) => r.scope === 'partner' && r.partnerId === c.partnerId));
  if (partner) return { rateBps: partner.rateBps, ruleId: partner.id, source: 'partner override' };
  if (c.foundingUntil && c.on < c.foundingUntil && c.foundingRateBps != null) return { rateBps: c.foundingRateBps, ruleId: null, source: 'founding partner' };
  const phase = c.launchPeriodEnds && c.on >= c.launchPeriodEnds ? 'target' : 'launch';
  const def = latest(live.filter((r) => r.scope === 'default' && r.productType === c.productType && r.phase === phase))
    ?? latest(live.filter((r) => r.scope === 'default' && r.productType === c.productType));
  if (!def) throw new Error(`No commission rule for ${c.productType}`);
  return { rateBps: def.rateBps, ruleId: def.id, source: `${phase} default` };
}

export const pct = (amount: number, bps: number) => {
  if (!Number.isInteger(amount)) throw new Error('amounts must be integer minor units');
  const sign = amount < 0 ? -1 : 1;
  return sign * Math.floor((Math.abs(amount) * bps + 5000) / 10000);
};

export type Quote = {
  grossMinor: number;
  passThroughMinor: number;
  commissionableMinor: number;
  commissionRateBps: number;
  commissionMinor: number;
  processingFeeMinor: number;
  processingFeePolicy: FeePolicy;
  partnerNetMinor: number;
};

/**
 * Split a booking. Commission is charged on the commissionable amount only;
 * pass-through items (park fees, permits, taxes) go to the partner in full.
 * Processing fees are either absorbed by the platform within its commission,
 * or passed to the partner as a separate line.
 */
export function quote(grossMinor: number, passThroughMinor: number, rateBps: number, fee: { policy: FeePolicy; bps: number } = { policy: 'absorbed', bps: 0 }): Quote {
  if (![grossMinor, passThroughMinor].every(Number.isInteger)) throw new Error('amounts must be integer minor units');
  if (passThroughMinor < 0 || grossMinor < 0 || passThroughMinor > grossMinor) throw new Error('pass-through must be between 0 and the gross amount');
  if (rateBps < 0 || rateBps > 5000) throw new Error('rate out of range');
  const commissionableMinor = grossMinor - passThroughMinor;
  const commissionMinor = pct(commissionableMinor, rateBps);
  const processingFeeMinor = pct(grossMinor, fee.bps);
  const partnerNetMinor = grossMinor - commissionMinor - (fee.policy === 'passed_to_partner' ? processingFeeMinor : 0);
  return { grossMinor, passThroughMinor, commissionableMinor, commissionRateBps: rateBps, commissionMinor, processingFeeMinor, processingFeePolicy: fee.policy, partnerNetMinor };
}

/**
 * Commission after a refund (rule 6). A full refund reverses all commission.
 * If the partner keeps a cancellation fee, commission applies to the retained
 * amount in proportion to the booking's commissionable share. Returns the
 * reversal as a negative ledger amount.
 */
export function refundAdjustment(b: Pick<Quote, 'grossMinor' | 'commissionableMinor' | 'commissionMinor' | 'commissionRateBps'>, retainedMinor: number) {
  if (!Number.isInteger(retainedMinor) || retainedMinor < 0 || retainedMinor > b.grossMinor) throw new Error('retained amount out of range');
  if (retainedMinor === 0 || b.grossMinor === 0) return { commissionAfterMinor: 0, reversalMinor: -b.commissionMinor };
  const retainedCommissionable = Math.floor((retainedMinor * b.commissionableMinor + Math.floor(b.grossMinor / 2)) / b.grossMinor);
  const commissionAfterMinor = Math.min(b.commissionMinor, pct(retainedCommissionable, b.commissionRateBps));
  return { commissionAfterMinor, reversalMinor: commissionAfterMinor - b.commissionMinor };
}

export const money = (minor: number, currency: string) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency, minimumFractionDigits: minor % 100 === 0 ? 0 : 2 }).format(minor / 100);
