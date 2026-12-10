import { createHmac, timingSafeEqual } from 'node:crypto';

const TOLERANCE_S = 300;

/** Stripe-style signature header: t=<unix seconds>,v1=<hex hmac of "t.body">. */
export function signPayload(body: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
}

export function verifySignature(body: string, header: string | null, secret: string, now = Math.floor(Date.now() / 1000)) {
  if (!header) throw new Error('missing signature');
  const parts = Object.fromEntries(header.split(',').map((kv) => kv.split('=') as [string, string]));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(now - t) > TOLERANCE_S) throw new Error('stale signature');
  const expected = Buffer.from(createHmac('sha256', secret).update(`${t}.${body}`).digest('hex'));
  const got = Buffer.from(parts.v1 ?? '');
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) throw new Error('bad signature');
}

