import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanFilter, toCsv, totalsByCurrency, type FinanceRow } from '../lib/financeMath.ts';

const row = (o: Partial<FinanceRow>): FinanceRow => ({ reference: 'EAD-AB12CD', created: '2027-01-05T10:00:00Z', status: 'confirmed', type: 'safari', partner: 'P', listing: 'L', currency: 'USD', gross: 100000, passThrough: 20000, commission: 9600, rateBps: 1200, processingFee: 0, partnerNet: 90400, refunded: 0, test: false, ...o });

test('totals per currency count only paid bookings', () => {
  const t = totalsByCurrency([row({}), row({ status: 'requested' }), row({ currency: 'KES', gross: 500 }), row({ status: 'refunded', refunded: 100000 })]);
  const usd = t.find((x) => x.currency === 'USD')!;
  assert.equal(usd.bookings, 2); assert.equal(usd.gross, 200000); assert.equal(usd.refunded, 100000);
  assert.equal(t.find((x) => x.currency === 'KES')!.bookings, 1);
});

test('CSV escapes quotes and neutralises formula cells', () => {
  const csv = toCsv([row({ partner: '=HYPERLINK("x")', listing: 'Mara, "luxury"' })]);
  const line = csv.split('\r\n')[1]!;
  assert.ok(line.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(line.includes('"Mara, ""luxury"""'));
  assert.ok(line.includes(',1000.00,200.00,96.00,12.00,0.00,904.00,0.00,no'));
});

test('filters reject malformed input', () => {
  assert.deepEqual(cleanFilter({ from: '2027-01-01', to: 'drop table', type: 'safari', currency: 'usd' }), { from: '2027-01-01', to: undefined, type: 'safari', currency: undefined, includeTest: false });
});
