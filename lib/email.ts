import 'server-only';
import { after } from 'next/server';
import { site } from '@/config/site';

/**
 * Transactional email through Resend's HTTP API. Configured by environment:
 *   RESEND_API_KEY  – a Resend API key
 *   EMAIL_FROM      – a sender on a domain verified in Resend, e.g. "East Africa Discover <hello@yourdomain>"
 *   TEAM_EMAIL      – where team alerts go (comma-separated for several people)
 * With any of these missing, nothing is sent and nothing fails: records are
 * always saved first, and email is only ever a courtesy on top.
 */
export type Mail = { to: string | string[]; subject: string; text: string; replyTo?: string };

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
const team = () => (process.env.TEAM_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean);

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Plain, readable HTML version of a text email, in the brand colours. */
export function toHtml(text: string): string {
  const body = esc(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#1E4A3E">$1</a>').split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px">${p.replace(/\n/g, '<br>')}</p>`).join('');
  return `<!doctype html><html><body style="margin:0;background:#FBF8F2"><div style="max-width:560px;margin:0 auto;padding:32px 24px;font:16px/1.55 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1d2422"><p style="margin:0 0 24px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8a5a2b;font-weight:600">${esc(site.name)}</p>${body}</div></body></html>`;
}

export async function sendEmail(m: Mail): Promise<{ sent: boolean; reason?: string }> {
  if (!emailConfigured()) return { sent: false, reason: 'not-configured' };
  const to = (Array.isArray(m.to) ? m.to : [m.to]).filter(Boolean);
  if (!to.length) return { sent: false, reason: 'no-recipient' };
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject: m.subject.slice(0, 200), text: m.text, html: toHtml(m.text), ...(m.replyTo ? { reply_to: m.replyTo } : {}) }),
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
  if (to.length) sendLater({ to, subject: `[${site.name}] ${subject}`, text, replyTo });
}

/** Email a signed-in user by their account id. */
export function emailUser(userId: string, subject: string, text: string) {
  after(async () => {
    if (!emailConfigured()) return;
    const { supabaseAdmin } = await import('@/lib/supabase/admin');
    const { data } = await supabaseAdmin().auth.admin.getUserById(userId);
    if (data.user?.email) await sendEmail({ to: data.user.email, subject, text });
  });
}

export const link = (path: string) => `${site.url}${path}`;
