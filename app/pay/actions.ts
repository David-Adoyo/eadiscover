'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { provider, sandboxSecret, signPayload, type PaymentEvent } from '@/lib/payments';
import { applyPaymentEvent } from '@/lib/commerce/bookings';
import { rateLimit } from '@/lib/guard';

/**
 * Sandbox checkout: builds the event the provider would send, signs it with the
 * sandbox secret and runs it through the same verification as the public webhook.
 */
export async function sandboxPay(fd: FormData) {
  const v = await requireViewer('/account');
  const id = String(fd.get('payment_id') ?? '');
  const outcome = fd.get('outcome') === 'fail' ? 'payment.failed' : 'payment.succeeded';
  if (!(await rateLimit('sandbox-pay', 20, 3600, v.id))) redirect('/account');
  const db = supabaseAdmin();
  const { data: pay } = await db.from('payments').select('id, provider, provider_ref, amount_minor, currency, status, bookings!inner(reference, traveller_id)').eq('id', id).maybeSingle();
  const b = pay?.bookings as unknown as { reference: string; traveller_id: string } | undefined;
  if (!pay || !b || b.traveller_id !== v.id || pay.provider !== 'sandbox') redirect('/account');
  if (pay.status === 'pending') {
    const p = provider();
    const event: PaymentEvent = { id: `evt_${randomUUID()}`, type: outcome, paymentRef: pay.provider_ref, amountMinor: pay.amount_minor, currency: pay.currency, created: Math.floor(Date.now() / 1000) };
    const body = JSON.stringify(event);
    await applyPaymentEvent(p.verifyWebhook(body, signPayload(body, sandboxSecret())), p.name);
  }
  redirect(`/account/bookings/${b.reference}?paid=${outcome === 'payment.succeeded' ? '1' : '0'}`);
}
