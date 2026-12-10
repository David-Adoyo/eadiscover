import { reportError } from './lib/reportError';

/**
 * Browser error tracking at zero cost to normal visits: the Sentry SDK is only
 * downloaded when an error actually happens. Errors inside React pages are
 * reported by app/error.tsx and app/global-error.tsx.
 */
if (process.env.NEXT_PUBLIC_SENTRY_DSN && typeof window !== 'undefined') {
  window.addEventListener('error', (e) => { if (e.error) reportError(e.error); });
  window.addEventListener('unhandledrejection', (e) => reportError(e.reason));
}
