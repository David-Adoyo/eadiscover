import 'server-only';
import { randomUUID } from 'node:crypto';
import { verifySignature } from './signature';
import { paymentsOpen } from './flag';
export { signPayload } from './signature';

/**
 * Payment provider adapter. Only the sandbox is implemented: it moves no money.
 * A real provider (see docs/payments-comparison.md) plugs in behind the same
 * interface once the owner has chosen one and signed its merchant agreement.
 */
export type PaymentEvent = { id: string; type: 'payment.succeeded' | 'payment.failed' | 'refund.succeeded'; paymentRef: string; amountMinor: number; currency: string; created: number };

export interface PaymentProvider {
  name: string;
  live: boolean;
  /** Start a checkout and return where to send the traveller. */
  createCheckout(p: { paymentId: string; amountMinor: number; currency: string; reference: string }): Promise<{ providerRef: string; url: string }>;
  refund(p: { providerRef: string; amountMinor: number }): Promise<{ ok: boolean; providerRef: string }>;
  /** Verify a webhook's signature and freshness; returns the event or throws. */
  verifyWebhook(rawBody: string, signatureHeader: string | null): PaymentEvent;
}

export function sandboxSecret() {
  const s = process.env.PAYMENTS_SANDBOX_SECRET;
  if (!s || s.length < 32) throw new Error('PAYMENTS_SANDBOX_SECRET is not configured');
  return s;
}

export const sandbox: PaymentProvider = {
  name: 'sandbox',
  live: false,
  async createCheckout({ paymentId }) {
    return { providerRef: `sbx_${randomUUID().replace(/-/g, '').slice(0, 20)}`, url: `/pay/sandbox/${paymentId}` };
  },
  async refund() {
    return { ok: true, providerRef: `sbx_re_${randomUUID().replace(/-/g, '').slice(0, 16)}` };
  },
  verifyWebhook(rawBody, header) {
    verifySignature(rawBody, header, sandboxSecret());
    const e = JSON.parse(rawBody) as PaymentEvent;
    if (!e.id || !e.type || !e.paymentRef) throw new Error('malformed event');
    return e;
  },
};

export const provider = (): PaymentProvider => sandbox;

/**
 * True only when a real payment provider is connected. While false the site is enquiry-led:
 * listing pages offer an enquiry instead of checkout, and bookListing refuses. Set
 * PAYMENTS_SANDBOX_PUBLIC=1 in a test environment to exercise the sandbox checkout.
 */
export const paymentsLive = () => paymentsOpen(provider().live);
