'use client';
import { createBrowserClient } from '@supabase/ssr';
import { supabasePublishableKey, supabaseUrl } from './env';

let client: ReturnType<typeof createBrowserClient> | null = null;
export const supabaseBrowser = () => (client ??= createBrowserClient(supabaseUrl, supabasePublishableKey));
