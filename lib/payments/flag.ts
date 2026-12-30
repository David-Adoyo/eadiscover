import { companyReady } from '@/config/site';
/**
 * Whether travellers may pay online. Real money needs a live provider AND published company details
 * (travellers must know who they contract with). The sandbox can be opened in a test environment with
 * PAYMENTS_SANDBOX_PUBLIC=1, which never moves money.
 */
export function paymentsOpen(providerLive: boolean) {
  if (process.env.PAYMENTS_SANDBOX_PUBLIC === '1') return true;
  return providerLive && companyReady();
}
/** For pages that only describe status: a real provider is configured and the company is ready. */
export const paymentsLiveStatic = () => !!process.env.PAYMENTS_PROVIDER && process.env.PAYMENTS_PROVIDER !== 'sandbox' && companyReady();
