import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabaseUrl } from './env';

/** Service client that bypasses RLS. Use only after checking the caller's permission on the server. */
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !key) throw new Error('Supabase is not configured');
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
