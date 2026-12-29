import 'server-only';
import { headers } from 'next/headers';
import { supabaseAdmin } from '@/lib/supabase/admin';

/** Fixed-window rate limit stored in Postgres, so it holds across serverless instances. Fails open if the database is unreachable. */
export async function rateLimit(name: string, max: number, windowSeconds: number, who?: string) {
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const key = `${name}:${who ?? ip}`;
  try {
    const { data, error } = await supabaseAdmin().rpc('hit_rate_limit', { k: key, max_hits: max, window_seconds: windowSeconds });
    if (error) return true;
    return data as unknown as boolean;
  } catch { return true; }
}

/** Explicit audit entry for actions taken with the service key (where auth.uid() is empty in triggers). */
export async function audit(actorId: string, action: string, entity: string, entityId: string, detail: Record<string, unknown> = {}) {
  await supabaseAdmin().from('audit_log').insert({ actor_id: actorId, action, entity, entity_id: entityId, detail });
}

const EMAIL_KINDS: Record<string, string> = { partner: 'Partner account', listing: 'Your listing', booking: 'Booking update', enquiry: 'Your trip request', review: 'Your review' };

/**
 * In-app notice, plus an email for partner, listing, booking and enquiry events (masterplan v2, section 21).
 * The email carries only the headline and a link, never booking or personal details.
 */
export async function notify(userId: string, kind: string, title: string, href?: string) {
  await supabaseAdmin().from('notifications').insert({ user_id: userId, kind, title, href: href ?? null });
  const kicker = EMAIL_KINDS[kind];
  if (!kicker) return;
  try {
    const { data } = await supabaseAdmin().auth.admin.getUserById(userId);
    const to = data.user?.email;
    if (!to) return;
    const { sendLater, link } = await import('@/lib/email');
    sendLater({ to, subject: title, heading: { kicker, title }, text: `${title}${href ? `\n\nSee the details: ${link(href)}` : ''}\n\nYou’re getting this because you have an East Africa Discover account.` });
  } catch { /* the in-app notice is already saved */ }
}

export const str = (fd: FormData, k: string, max = 400) => String(fd.get(k) ?? '').trim().slice(0, max);
/** Parse a major-unit amount ("1,500.50") into integer minor units, or null. */
export const toMinor = (v: string) => {
  const n = Number(v.replace(/[,\s]/g, ''));
  return v.trim() === '' || !Number.isFinite(n) || n < 0 || n > 10_000_000 ? null : Math.round(n * 100);
};
