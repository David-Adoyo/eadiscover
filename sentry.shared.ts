/** Shared Sentry settings. Sentry stays off unless NEXT_PUBLIC_SENTRY_DSN is set. */
export const sentryOptions = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV ?? 'development',
  // A sample of requests is traced for speed; every error is always captured.
  tracesSampleRate: 0.1,
  // Never attach IP addresses, cookies or request bodies.
  sendDefaultPii: false,
  enableLogs: true,
};
