import 'server-only';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { supabasePublishableKey, supabaseUrl } from './env';

/** Supabase client acting as the signed-in visitor (RLS applies). Server components, actions and route handlers only. */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a server component: proxy.ts refreshes the session */ }
      },
    },
  });
}
