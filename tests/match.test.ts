import test from 'node:test';
import assert from 'node:assert/strict';
import { rankTrips, scoreTrip, budgetRange, fromPriceInBand, type MatchListing } from '../lib/match.ts';

const rates = { rates: { USD: 1, KES: 130, EUR: 0.9 } };
const tier = (price: number, months: number[] = [], min = 1, max: number | null = null, label = 'All year') => ({ label, months, min, max, price, park: 0 });
const L = (slug: string, o: Partial<MatchListing> = {}): MatchListing => ({ slug, market: 'kenya', places: ['kenya/maasai-mara'], days: 6, tiers: [tier(250000)], currency: 'USD', category: 'safari', ...o });

test('budget bands read from planner labels and filter keys', () => {
  assert.deepEqual(budgetRange('US$3,000–6,000'), { key: '3-6k', label: 'US$3,000–6,000', min: 3000, max: 6000 });
  assert.equal(budgetRange('o10k')?.max, null);
  assert.equal(budgetRange('Rather not say'), null);
});

test('within budget ranks above a little over; far over is left out', () => {
  const req = { markets: ['kenya'], month: null, adults: 2, children: 0, budget: 'Under US$3,000' };
  const list = [L('within', { tiers: [tier(280000)] }), L('near', { tiers: [tier(330000)] }), L('far', { tiers: [tier(500000)] })];
  const r = rankTrips(list, req, rates);
  assert.deepEqual(r.map((m) => m.slug), ['within', 'near']);
  assert.equal(r[0]!.fit, 'within'); assert.equal(r[1]!.fit, 'near');
  assert.equal(r[0]!.total, 560000);
});

test('uses the price for their month and group size, converted to dollars', () => {
  const l = L('kes', { currency: 'KES', tiers: [tier(39000000, [7, 8, 9, 10], 2, 3, 'High season'), tier(26000000, [], 1, null)] });
  const m = scoreTrip(l, { markets: [], month: 8, adults: 2, children: 0, budget: 'US$3,000–6,000' }, rates)!;
  assert.equal(m.perPerson, 39000000); assert.equal(m.priceFor, 'High season');
  assert.equal(Math.round(m.perPersonUsd!), 3000);
  assert.equal(m.fit, 'within');
  assert.ok(m.reasons.includes('Priced for your month'));
});

test('wrong country, or no price for the group size, is left out', () => {
  assert.equal(scoreTrip(L('tz', { market: 'tanzania', places: ['tanzania/serengeti'] }), { markets: ['uganda'], month: null, adults: 2, children: 0 }, rates), null);
  assert.equal(scoreTrip(L('pair', { tiers: [tier(100000, [], 1, 2)] }), { markets: [], month: null, adults: 6, children: 0 }, rates), null);
});

test('chosen place and length lift a trip', () => {
  const req = { markets: ['kenya'], place: 'kenya/amboseli', month: null, length: 'Up to a week', adults: 2, children: 0 };
  const r = rankTrips([L('mara'), L('amboseli', { places: ['kenya/amboseli'] })], req, rates);
  assert.equal(r[0]!.slug, 'amboseli');
  assert.ok(r[0]!.reasons.includes('Visits the place you chose'));
  assert.ok(r[0]!.reasons.some((x) => x.includes('the length you want')));
});

test('from-price budget filter', () => {
  assert.equal(fromPriceInBand(250000, 'USD', 'u3000', rates), true);
  assert.equal(fromPriceInBand(250000, 'USD', '3-6k', rates), false);
  assert.equal(fromPriceInBand(52000000, 'KES', '3-6k', rates), true);
  assert.equal(fromPriceInBand(null, 'USD', 'u3000', rates), false);
});
