import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quote, refundAdjustment, resolveRate, type Rule } from '../lib/commerce/commission.ts';

const usd = (d: number) => Math.round(d * 100);

const rules: Rule[] = [
  { id: 1, scope: 'default', productType: 'safari', phase: 'launch', rateBps: 1200, effectiveFrom: '2026-01-01' },
  { id: 2, scope: 'default', productType: 'safari', phase: 'target', rateBps: 1500, effectiveFrom: '2026-01-01' },
  { id: 3, scope: 'default', productType: 'day', phase: 'launch', rateBps: 1800, effectiveFrom: '2026-01-01' },
  { id: 4, scope: 'default', productType: 'day', phase: 'target', rateBps: 2000, effectiveFrom: '2026-01-01' },
];
const ctx = { productType: 'safari' as const, partnerId: 'p1', listingId: 'l1', on: '2027-02-01' };

test('worked example: $6,000 safari with $1,500 park fees at 12%', () => {
  const q = quote(usd(6000), usd(1500), 1200);
  assert.equal(q.commissionableMinor, usd(4500));
  assert.equal(q.commissionMinor, usd(540));
  assert.equal(q.partnerNetMinor, usd(5460));
});

test('pass-through items are never commissioned', () => {
  assert.equal(quote(usd(1500), usd(1500), 1200).commissionMinor, 0);
  assert.throws(() => quote(usd(100), usd(200), 1200));
});

test('full refund reverses commission in full', () => {
  const q = quote(usd(6000), usd(1500), 1200);
  assert.deepEqual(refundAdjustment(q, 0), { commissionAfterMinor: 0, reversalMinor: -usd(540) });
});

test('partial cancellation: commission applies proportionally to the retained amount', () => {
  const q = quote(usd(6000), usd(1500), 1200);
  // Partner keeps $1,200 (20%). Commissionable share 75% → $900 × 12% = $108.
  const r = refundAdjustment(q, usd(1200));
  assert.equal(r.commissionAfterMinor, usd(108));
  assert.equal(r.reversalMinor, usd(108) - usd(540));
  // Nothing refunded: no reversal.
  assert.equal(refundAdjustment(q, usd(6000)).reversalMinor, 0);
});

test('rate is locked at booking: a later rate change does not alter it', () => {
  const at = resolveRate(rules, ctx);
  const booked = quote(usd(6000), usd(1500), at.rateBps);
  const later: Rule[] = [...rules, { id: 9, scope: 'default', productType: 'safari', phase: 'launch', rateBps: 1400, effectiveFrom: '2027-03-01' }];
  assert.equal(resolveRate(later, ctx).rateBps, 1200, 'old date keeps old rate');
  assert.equal(resolveRate(later, { ...ctx, on: '2027-03-02' }).rateBps, 1400, 'new bookings get the new rate');
  assert.equal(booked.commissionMinor, usd(540), 'stored booking amount unchanged');
});

test('launch then target phase', () => {
  assert.equal(resolveRate(rules, { ...ctx, launchPeriodEnds: '2027-06-01' }).rateBps, 1200);
  assert.equal(resolveRate(rules, { ...ctx, on: '2027-06-01', launchPeriodEnds: '2027-06-01' }).rateBps, 1500);
  assert.equal(resolveRate(rules, { ...ctx, productType: 'day' }).rateBps, 1800);
});

test('founding-partner rate expires automatically', () => {
  const f = { ...ctx, foundingUntil: '2027-12-01', foundingRateBps: 1000 };
  assert.equal(resolveRate(rules, f).rateBps, 1000);
  assert.equal(resolveRate(rules, { ...f, on: '2027-12-01' }).rateBps, 1200);
});

test('overrides: listing beats partner beats founding beats default', () => {
  const o: Rule[] = [...rules,
    { id: 10, scope: 'partner', partnerId: 'p1', phase: 'override', rateBps: 1100, effectiveFrom: '2026-06-01' },
    { id: 11, scope: 'listing', listingId: 'l1', phase: 'override', rateBps: 900, effectiveFrom: '2026-06-01', effectiveTo: '2027-03-01' }];
  const f = { ...ctx, foundingUntil: '2028-01-01', foundingRateBps: 1000 };
  assert.equal(resolveRate(o, f).rateBps, 900);
  assert.equal(resolveRate(o, { ...f, on: '2027-04-01' }).rateBps, 1100, 'listing override ended');
});

test('processing-fee policy is configurable', () => {
  const absorbed = quote(usd(6000), usd(1500), 1200, { policy: 'absorbed', bps: 290 });
  const passed = quote(usd(6000), usd(1500), 1200, { policy: 'passed_to_partner', bps: 290 });
  assert.equal(absorbed.processingFeeMinor, usd(174));
  assert.equal(absorbed.partnerNetMinor, usd(5460));
  assert.equal(passed.partnerNetMinor, usd(5460) - usd(174));
});
