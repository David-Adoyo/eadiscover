import { test } from 'node:test';
import assert from 'node:assert/strict';

import { signPayload as sign0, verifySignature as verify } from '../lib/payments/signature.ts';
const sign = (b: string, s: string, t: number) => sign0(b, s, t);
const secret = 'x'.repeat(40), body = '{"id":"evt_1"}', t = 1_800_000_000;

test('accepts a fresh, correctly signed webhook', () => assert.doesNotThrow(() => verify(body, sign(body, secret, t), secret, t + 10)));
test('rejects a tampered body', () => assert.throws(() => verify('{"id":"evt_2"}', sign(body, secret, t), secret, t), /bad/));
test('rejects a replay older than five minutes', () => assert.throws(() => verify(body, sign(body, secret, t), secret, t + 301), /stale/));
test('rejects a wrong secret and a missing header', () => {
  assert.throws(() => verify(body, sign(body, 'y'.repeat(40), t), secret, t), /bad/);
  assert.throws(() => verify(body, null, secret, t), /missing/);
});
