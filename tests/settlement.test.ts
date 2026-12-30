import test from 'node:test';
import assert from 'node:assert/strict';
import { partnerPayable, settlementLines, monthRange, type SettleBooking } from '../lib/commerce/settlementMath.ts';

const b = (o: Partial<SettleBooking>): SettleBooking => ({ partnerId: 'p1', partner: 'Savanna', reference: 'EAD-AAAAAA', status: 'confirmed', currency: 'USD', grossMinor: 200000, commissionMinor: 19200, processingFeeMinor: 0, refundedMinor: 0, reversedMinor: 0, isTest: false, ...o });

test('confirmed booking: gross less commission', () => assert.equal(partnerPayable(b({})), 180800));
test('full refund: partner owed nothing', () => assert.equal(partnerPayable(b({ status: 'refunded', refundedMinor: 200000, reversedMinor: 19200 })), 0));
test('partial refund: keeps the retained part less its commission', () => {
  // Retains 50,000 of 200,000; commission on the commissionable share of that is kept, the rest reversed.
  assert.equal(partnerPayable(b({ status: 'partially_refunded', refundedMinor: 150000, reversedMinor: 14400 })), 50000 - 4800);
});
test('unpaid or cancelled bookings are not settled', () => {
  for (const status of ['requested', 'awaiting_payment', 'cancelled', 'expired', 'declined']) assert.equal(partnerPayable(b({ status })), 0);
});
test('lines group by partner and currency', () => {
  const l = settlementLines([b({}), b({ reference: 'EAD-BBBBBB' }), b({ currency: 'KES', grossMinor: 1000, commissionMinor: 100 }), b({ status: 'cancelled' })]);
  assert.equal(l.length, 2);
  assert.deepEqual(l.find((x) => x.currency === 'USD')!.references, ['EAD-AAAAAA', 'EAD-BBBBBB']);
  assert.equal(l.find((x) => x.currency === 'USD')!.payableMinor, 361600);
});
test('month range', () => { assert.deepEqual(monthRange('2027-02'), { start: '2027-02-01', end: '2027-02-28' }); assert.equal(monthRange('2027-13'), null); });
