/** Runs once when the server starts: fail loudly in production if a required secret is missing. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const required = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY', 'PAYMENTS_SANDBOX_SECRET'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) console.error(`[config] Missing environment variables: ${missing.join(', ')}. Sign-in, forms and bookings will not work.`);
  if ((process.env.PAYMENTS_SANDBOX_SECRET ?? '').length < 32) console.error('[config] PAYMENTS_SANDBOX_SECRET must be at least 32 characters.');
}
