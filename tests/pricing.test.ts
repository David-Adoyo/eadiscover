import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTiers, parseRoute, pickTier, lowestTier, monthsLabel, routeDays, routePlaces, groupLabel } from '../lib/commerce/pricing.ts';

const tiers = parseTiers([
  { label: 'Green season', months: [4, 5], min: 1, max: null, price: 300000, park: 80000 },
  { label: 'High season', months: [7, 8, 9, 10], min: 2, max: 3, price: 520000, park: 120000 },
  { label: 'High season', months: [7, 8, 9, 10], min: 4, max: 6, price: 450000, park: 120000 },
  { label: '', months: [], min: 1, max: null, price: 480000, park: 100000 },
]);

test('valid tiers parse, blank label becomes the season', () => {
  assert.ok('tiers' in tiers);
  assert.equal(tiers.tiers[3]!.label, 'All year');
});

test('picks the narrowest matching row', () => {
  assert.ok('tiers' in tiers);
  assert.equal(pickTier(tiers.tiers, 8, 2)!.price, 520000);
  assert.equal(pickTier(tiers.tiers, 8, 5)!.price, 450000);
  assert.equal(pickTier(tiers.tiers, 4, 2)!.price, 300000);
  assert.equal(pickTier(tiers.tiers, 8, 1)!.price, 480000); // solo in high season falls back to all-year
  assert.equal(pickTier(tiers.tiers, 12, 3)!.price, 480000);
});

test('no row fits → null', () => {
  const t = parseTiers([{ months: [7], min: 2, max: 4, price: 100, park: 0 }]);
  assert.ok('tiers' in t);
  assert.equal(pickTier(t.tiers, 1, 2), null);
  assert.equal(pickTier(t.tiers, 7, 6), null);
});

test('lowest price and labels', () => {
  assert.ok('tiers' in tiers);
  assert.equal(lowestTier(tiers.tiers)!.price, 300000);
  assert.equal(monthsLabel([1, 2, 3, 7, 8, 9, 10]), 'Jan–Mar, Jul–Oct');
  assert.equal(monthsLabel([]), 'All year');
  assert.equal(groupLabel({ min: 2, max: 3 }), '2–3 people');
  assert.equal(groupLabel({ min: 1, max: null }), 'Any group');
});

test('rejects bad rows', () => {
  assert.ok('error' in parseTiers([{ price: 100, park: 200 }]));
  assert.ok('error' in parseTiers([{ price: 100, min: 5, max: 2 }]));
  assert.ok('error' in parseTiers([{ price: 0 }]));
});

test('routes: validate, order, count days, collect our places', () => {
  const known = new Set(['kenya/maasai-mara', 'kenya/amboseli']);
  const r = parseRoute([
    { d1: 4, d2: 5, place: 'kenya/amboseli', title: 'Amboseli' },
    { d1: 1, d2: 3, place: 'kenya/maasai-mara', name: 'Olare Motorogi Conservancy' },
    { d1: 6, place: 'nowhere/fake', name: 'Nairobi' },
  ], known);
  assert.ok('stops' in r);
  assert.deepEqual(r.stops.map((s) => s.d1), [1, 4, 6]);
  assert.equal(r.stops[2]!.place, null); // unknown key is dropped, free text kept
  assert.equal(routeDays(r.stops), 6);
  assert.deepEqual(routePlaces(r.stops, 'kenya/amboseli'), ['kenya/amboseli', 'kenya/maasai-mara']);
  assert.ok('error' in parseRoute([{ d1: 3, d2: 1, name: 'x' }], known));
  assert.ok('error' in parseRoute([{ d1: 1 }], known));
});
