import 'server-only';
import { after } from 'next/server';
import { site } from '@/config/site';
import { brandEmail, textToBodyHtml } from '@/lib/emailLayout';

/**
 * Transactional email through Resend's HTTP API. Configured by environment:
 *   RESEND_API_KEY  – a Resend API key
 *   EMAIL_FROM      – a sender on a domain verified in Resend, e.g. "East Africa Discover <hello@yourdomain>"
 *   TEAM_EMAIL      – where team alerts go (comma-separated for several people)
 * With any of these missing, nothing is sent and nothing fails: records are
 * always saved first, and email is only ever a courtesy on top.
 */
export type Mail = { to: string | string[]; subject: string; text: string; replyTo?: string; html?: string; heading?: { kicker?: string; title?: string; accent?: string } };

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
const team = () => (process.env.TEAM_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean);

/** Branded HTML version of a text email. The first line becomes the headline. */
export function toHtml(text: string, opts: { kicker?: string; title?: string; accent?: string; to?: string } = {}): string {
  return brandEmail({ kicker: opts.kicker ?? 'East Africa Discover', title: opts.title ?? 'A note from', accent: opts.accent ?? 'us.', bodyHtml: textToBodyHtml(text), siteUrl: site.url, to: opts.to });
}

export async function sendEmail(m: Mail): Promise<{ sent: boolean; reason?: string }> {
  if (!emailConfigured()) return { sent: false, reason: 'not-configured' };
  const to = (Array.isArray(m.to) ? m.to : [m.to]).filter(Boolean);
  if (!to.length) return { sent: false, reason: 'no-recipient' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject: m.subject.slice(0, 200), text: m.text, html: m.html ?? toHtml(m.text, { ...m.heading, to: to.length === 1 ? to[0] : undefined }), ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!res.ok) console.error('email send failed', res.status, (await res.text()).slice(0, 200));
    return { sent: res.ok, reason: res.ok ? undefined : `http-${res.status}` };
  } catch (e) {
    console.error('email send error', e);
    return { sent: false, reason: 'error' };
  }
}

/** Send after the response has gone, so visitors never wait on email. */
export function sendLater(m: Mail) { after(() => sendEmail(m).then(() => undefined)); }

/** Alert the team. Silently skipped when TEAM_EMAIL is not set. */
export function alertTeam(subject: string, text: string, replyTo?: string) {
  const to = team();
  if (to.length) sendLater({ to, subject: `[${site.name}] ${subject}`, text, replyTo, heading: { kicker: 'Team alert', title: 'New on the', accent: 'site.' } });
}

/** Email a signed-in user by their account id. */
export function emailUser(userId: string, subject: string, text: string, heading?: Mail['heading']) {
  after(async () => {
    if (!emailConfigured()) return;
    const { supabaseAdmin } = await import('@/lib/supabase/admin');
    const { data } = await supabaseAdmin().auth.admin.getUserById(userId);
    if (data.user?.email) await sendEmail({ to: data.user.email, subject, text, heading });
  });
}

export const link = (path: string) => `${site.url}${path}`;
