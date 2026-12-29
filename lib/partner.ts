import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const MARKETS = [['kenya', 'Kenya'], ['tanzania', 'Tanzania'], ['zanzibar', 'Zanzibar, Tanzania'], ['uganda', 'Uganda'], ['rwanda', 'Rwanda']] as const;
export const KINDS = [['guide', 'Independent guide'], ['operator', 'Tour or safari operator'], ['lodge', 'Lodge, camp or hotel'], ['host', 'Host or homestay'], ['skipper', 'Skipper or boat operator'], ['other', 'Other']] as const;
export const PRODUCT_TYPES = [['safari', 'Multi-day safari or journey'], ['stay', 'Stay (lodge, camp, villa)'], ['day', 'Day experience or activity'], ['celebration', 'Celebration or event'], ['transport', 'Transport (transfers, drivers, vehicle hire)'], ['guide', 'Local guide or host']] as const;
export const CHECK_LABELS: Record<string, string> = {
  identity: 'Identity document', business_registration: 'Business registration', tourism_licence: 'Tourism licence', insurance: 'Liability insurance',
  guide_certification: 'Guide certification', references: 'Two references', site_visit: 'Site visit or video call', bank_details: 'Payout bank details',
};
/** Stable display order for verification checks. */
export const byCheck = (a: { check_type: string }, b: { check_type: string }) => Object.keys(CHECK_LABELS).indexOf(a.check_type) - Object.keys(CHECK_LABELS).indexOf(b.check_type);
export const requiredChecks = (kind: string) => ['identity', 'business_registration', 'tourism_licence', 'insurance', ...(kind === 'guide' ? ['guide_certification'] : []), 'references', 'bank_details'];
export const PARTNER_TERMS_VERSION = 'draft-2026-12';

export type Partner = { id: string; name: string; kind: string; market: string; base_place: string | null; bio: string | null; website: string | null; phone: string | null; licence_number: string | null; status: string; review_note: string | null; founding_partner_until: string | null; verified_at: string | null; created_at: string };

/** The signed-in user's partner record (first one), or null. */
export const getMyPartner = cache(async (next = '/partner') => {
  const v = await requireViewer(next);
  // Read with the server key: phone and website are hidden from the public API, and this is the owner's own record.
  const sb = supabaseAdmin();
  const { data } = await sb.from('partners').select('id, name, kind, market, base_place, bio, website, phone, licence_number, status, review_note, founding_partner_until, verified_at, created_at').eq('owner_id', v.id).is('deleted_at', null).order('created_at').limit(1).maybeSingle();
  return { viewer: v, partner: data as Partner | null };
});

export async function requirePartner() {
  const r = await getMyPartner();
  if (!r.partner) redirect('/partners/apply');
  return r as { viewer: typeof r.viewer; partner: Partner };
}
