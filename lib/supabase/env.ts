/** Supabase settings. Public values are safe in the browser; the secret key is server-only (see admin.ts). */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';
export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
