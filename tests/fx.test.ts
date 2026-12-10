import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, approx } from '../lib/fxMath.ts';

const r = { rates: { USD: 1, EUR: 0.9, KES: 129, GBP: 0.78 } };

test('converts through USD', () => {
  assert.equal(convert(320000, 'USD', 'KES', r), 320000 * 129);
  assert.equal(Math.round(convert(129000, 'KES', 'USD', r)!), 1000);
  assert.equal(Math.round(convert(100000, 'EUR', 'GBP', r)!), Math.round((100000 / 0.9) * 0.78));
});

test('same currency is unchanged; missing rate gives null', () => {
  assert.equal(convert(500, 'USD', 'USD', null), 500);
  assert.equal(convert(500, 'USD', 'RWF', r), null);
  assert.equal(convert(500, 'USD', 'EUR', null), null);
});

test('approximate formatting rounds to three significant figures', () => {
  assert.equal(approx(41_234_567, 'KES').replace(/\s/g, ' '), 'KES 412,000');
  assert.equal(approx(193_456, 'EUR'), '€1,930');
});
