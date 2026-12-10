/** Send an error to Sentry from an error page, loading the SDK if it isn't loaded yet. */
let sent = 0;
export function reportError(error: unknown) {
  if (!process.env.NEXT_PUBLIC_SENTRY_DSN || sent++ >= 10) return; // cap per page view
  void import('@sentry/nextjs').then(async (S) => {
    if (!S.getClient()) S.init((await import('../sentry.shared')).sentryOptions);
    S.captureException(error);
  });
}
