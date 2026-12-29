import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseConfigured } from '@/lib/supabase/env';
import { can, type Perm } from '@/lib/staff';

export type Role = 'traveller' | 'partner' | 'editor' | 'admin';
export type Viewer = { id: string; email: string; role: Role; staffRole: string | null; displayName: string | null; currency: string; homeCountry: string | null; marketingConsent: boolean };

/** The signed-in visitor and their profile, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!supabaseConfigured) return null;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: p } = await sb.from('profiles').select('role, display_name, currency, home_country, marketing_consent').eq('id', user.id).maybeSingle();
  // staff_role arrives with migration 20261229000200; read it separately so sign-in works before then.
  let staffRole: string | null = null;
  if (p?.role === 'admin' || p?.role === 'editor') {
    const { data: sr } = await sb.from('profiles').select('staff_role').eq('id', user.id).maybeSingle();
    staffRole = ((sr as { staff_role?: string | null } | null)?.staff_role) ?? null;
  }
  return { id: user.id, email: user.email ?? '', role: (p?.role as Role) ?? 'traveller', staffRole, displayName: p?.display_name ?? null, currency: p?.currency ?? 'USD', homeCountry: p?.home_country ?? null, marketingConsent: p?.marketing_consent ?? false };
});

export async function requireViewer(next = '/account') {
  const v = await getViewer();
  if (!v) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return v;
}
export const isStaff = (v: Viewer | null) => !!v && (v.role === 'admin' || v.role === 'editor');
/** Staff only; with a permission, only staff whose role grants it (checked on the server for every page and action). */
export async function requireStaff(perm?: Perm) {
  const v = await requireViewer('/admin');
  if (!isStaff(v)) redirect('/account?denied=admin');
  if (perm && !can(v.role, v.staffRole, perm)) redirect('/admin?denied=' + perm);
  return v;
}
export const viewerCan = (v: Viewer | null, perm: Perm) => !!v && can(v.role, v.staffRole, perm);

/** Only allow same-site relative paths as a post-sign-in destination. */
export const safeNext = (n: unknown, fallback = '/account') => (typeof n === 'string' && /^\/(?!\/)[\w\-/?=&%.#]*$/.test(n) ? n : fallback);
