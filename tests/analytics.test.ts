import test from 'node:test';
import assert from 'node:assert/strict';
import { summarise, type BRow, type ERow } from '../lib/analyticsMath.ts';

const b = (o: Partial<BRow>): BRow => ({ status: 'confirmed', gross_minor: 100000, commission_minor: 12000, currency: 'USD', partner: 'A', market: 'kenya', is_test: false, ...o });
const e = (o: Partial<ERow>): ERow => ({ kind: 'enquiry', topic: 'Trip planner', status: 'new', market: 'kenya', ...o });

test('counts only paid bookings toward value and commission, per currency', () => {
  const s = summarise([b({}), b({ currency: 'KES', gross_minor: 500, commission_minor: 50 }), b({ status: 'requested' }), b({ status: 'refunded' })], [], false);
  assert.deepEqual(s.gbv, { USD: 100000, KES: 500 });
  assert.deepEqual(s.commission, { USD: 12000, KES: 50 });
  assert.equal(s.bookings, 4); assert.equal(s.paidBookings, 2); assert.equal(s.cancelled, 1);
});
test('test bookings are excluded unless asked for', () => {
  assert.equal(summarise([b({ is_test: true })], [], false).paidBookings, 0);
  assert.equal(summarise([b({ is_test: true })], [], true).paidBookings, 1);
});
test('conversion and destination demand from enquiries', () => {
  const s = summarise([b({ market: 'uganda' })], [e({ status: 'converted', market: 'kenya, tanzania' }), e({}), e({ kind: 'newsletter', market: null })], false);
  assert.equal(s.enquiries, 2); assert.equal(s.signups, 1); assert.equal(s.conversion, 0.5);
  assert.deepEqual(s.markets.map((m) => [m.key, m.enquiries, m.bookings]), [['kenya', 2, 0], ['uganda', 0, 1], ['tanzania', 1, 0]]);
});
