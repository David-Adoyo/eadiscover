import test from 'node:test';
import assert from 'node:assert/strict';
import { matches, priceFor, sortRows, type SearchRow } from '../lib/tripSearch.ts';

const tier = (o: object) => ({ label: 'T', months: [], min: 1, max: null, price: 100000, park: 0, ...o });
const row = (o: Partial<SearchRow> & { id?: string }): SearchRow & { id: string } => ({ id: 'x', fromMinor: 100000, currency: 'USD', days: 5, publishedAt: '2027-01-01', tiers: [], stayKind: null, rating: null, hasPhoto: false, ...o });
const usd = (m: number) => m;

test('group size and month filter on real price tiers', () => {
  const t = row({ tiers: [tier({ months: [7, 8, 9], min: 2, max: 4, price: 150000 })] });
  assert.equal(matches(t, { travellers: 2, month: 8 }), true);
  assert.equal(matches(t, { travellers: 6 }), false);
  assert.equal(matches(t, { month: 1 }), false);
  assert.equal(matches(row({}), { travellers: 9, month: 1 }), true); // no table: partner prices on request
  assert.equal(priceFor(t, { travellers: 3, month: 9 }), 150000);
});
test('stay kind filter', () => {
  assert.equal(matches(row({ stayKind: 'camp' }), { stay: 'camp' }), true);
  assert.equal(matches(row({ stayKind: 'lodge' }), { stay: 'camp' }), false);
});
test('sorts by price, duration, rating and recency', () => {
  const a = row({ id: 'a', fromMinor: 300, days: 2, publishedAt: '2027-01-03', rating: { avg: 4.9, count: 5 } });
  const b = row({ id: 'b', fromMinor: 100, days: 9, publishedAt: '2027-01-01', rating: { avg: 5, count: 1 } });
  const c = row({ id: 'c', fromMinor: null, days: null, publishedAt: '2027-01-02', rating: { avg: 4.1, count: 12 } });
  const ids = (s: Parameters<typeof sortRows>[1]) => sortRows([a, b, c], s, {}, usd).map((r) => r.id).join('');
  assert.equal(ids('price-asc'), 'bac');
  assert.equal(ids('price-desc'), 'abc');
  assert.equal(ids('duration-asc'), 'abc');
  assert.equal(ids('recent'), 'acb');
  assert.equal(ids('rating'), 'acb'); // b has one review only: not ranked above reviewed trips
});
