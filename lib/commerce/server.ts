import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { resolveRate, type ProductType, type Rule } from './commission';

export type Settings = { processing_fee_policy: 'absorbed' | 'passed_to_partner'; processing_fee_bps: number; founding_partner_cap: number | null; founding_rate_bps: number; founding_months: number; founding_notice_days: number | null; offplatform_reporting_days: number | null; launch_period_ends: string | null; payments_live: boolean };

export async function loadCommission() {
  const db = supabaseAdmin();
  const [{ data: rules }, { data: settings }] = await Promise.all([
    db.from('commission_rules').select('*').order('id'),
    db.from('platform_settings').select('*').single(),
  ]);
  const mapped: Rule[] = (rules ?? []).map((r) => ({ id: r.id, scope: r.scope, productType: r.product_type, partnerId: r.partner_id, listingId: r.listing_id, phase: r.phase, rateBps: r.rate_bps, effectiveFrom: r.effective_from, effectiveTo: r.effective_to }));
  return { rules: mapped, raw: rules ?? [], settings: settings as Settings };
}

export const today = () => new Date().toISOString().slice(0, 10);

export async function rateFor(p: { productType: ProductType; partnerId: string; listingId: string; foundingUntil: string | null }) {
  const { rules, settings } = await loadCommission();
  const r = resolveRate(rules, { ...p, on: today(), launchPeriodEnds: settings.launch_period_ends, foundingRateBps: settings.founding_rate_bps });
  return { ...r, settings };
}
