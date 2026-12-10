import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabaseUrl, supabasePublishableKey as supabaseKey } from './env';

/** Anonymous, cookie-free client for public reads, so pages can stay statically cached. RLS applies. */
export function supabasePublic() {
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
