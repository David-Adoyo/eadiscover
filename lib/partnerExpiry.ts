import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { notify } from '@/lib/guard';

/** Days before a licence, insurance or certificate expires that the partner is reminded. */
export const EXPIRY_WARN_DAYS = 30;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export type ExpiringCheck = { partnerId: string; partnerName: string; checkType: string; expiresOn: string; expired: boolean };

/** Passed checks that have expired or expire within the warning window, soonest first. */
export async function expiringChecks(partnerId?: string): Promise<ExpiringCheck[]> {
  const limit = new Date(Date.now() + EXPIRY_WARN_DAYS * 864e5);
  let q = supabaseAdmin().from('partner_checks').select('partner_id, check_type, expires_on, partners!inner(name, status, deleted_at)')
    .eq('status', 'passed').not('expires_on', 'is', null).lte('expires_on', iso(limit)).is('partners.deleted_at', null).order('expires_on');
  if (partnerId) q = q.eq('partner_id', partnerId);
  const { data } = await q;
  const today = iso(new Date());
  return (data ?? []).map((c) => ({ partnerId: c.partner_id, partnerName: (c.partners as unknown as { name: string }).name, checkType: c.check_type, expiresOn: c.expires_on!, expired: c.expires_on! < today }));
}

/**
 * Runs when staff or partners open their dashboards (like booking-hold expiry): a verified partner whose
 * passed document has expired becomes "expired" and drops out of search until it is renewed and re-checked;
 * partners get one reminder per document within the warning window.
 */
export async function sweepExpiries(): Promise<void> {
  const db = supabaseAdmin();
  let list: ExpiringCheck[];
  try { list = await expiringChecks(); } catch { return; }
  for (const c of list) {
    const { data: p } = await db.from('partners').select('id, owner_id, status').eq('id', c.partnerId).maybeSingle();
    if (!p) continue;
    if (c.expired && p.status === 'verified') {
      const { error } = await db.from('partners').update({ status: 'expired', review_note: `Your ${c.checkType.replace(/_/g, ' ')} expired on ${c.expiresOn}. Upload the renewed document to go live again.` }).eq('id', p.id).eq('status', 'verified');
      if (error) continue; // status value not migrated yet: leave the partner as is
      await db.from('audit_log').insert({ actor_id: null, action: 'expire', entity: 'partners', entity_id: p.id, detail: { check: c.checkType, expired_on: c.expiresOn, by: 'expiry sweep' } });
      await notify(p.owner_id, 'verification', `Your ${c.checkType.replace(/_/g, ' ')} has expired: your trips are hidden until it is renewed`, '/partner/verification');
      continue;
    }
    if (!c.expired) {
      const { data: done } = await db.from('partner_checks').update({ expiry_notified_on: iso(new Date()) }).eq('partner_id', p.id).eq('check_type', c.checkType).or(`expiry_notified_on.is.null,expiry_notified_on.lt.${iso(new Date(Date.parse(c.expiresOn) - EXPIRY_WARN_DAYS * 864e5))}`).select('partner_id');
      if (done?.length) {
        await notify(p.owner_id, 'verification', `Your ${c.checkType.replace(/_/g, ' ')} expires on ${c.expiresOn}. Upload the renewal to stay live.`, '/partner/verification');
      }
    }
  }
}
