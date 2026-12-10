import { NextResponse, type NextRequest } from 'next/server';
import { provider } from '@/lib/payments';
import { applyPaymentEvent } from '@/lib/commerce/bookings';

/** Provider webhooks. Signed (HMAC), time-limited and idempotent: each event id is applied once. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (raw.length > 64_000) return NextResponse.json({ error: 'too large' }, { status: 413 });
  const p = provider();
  let event;
  try { event = p.verifyWebhook(raw, req.headers.get('x-ead-signature')); } catch { return NextResponse.json({ error: 'invalid signature' }, { status: 400 }); }
  const r = await applyPaymentEvent(event, p.name);
  return NextResponse.json(r);
}
