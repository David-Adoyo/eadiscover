import 'server-only';
import { site } from '@/config/site';
import { brandEmail, esc } from '@/lib/emailLayout';
import { emailConfigured, sendEmail } from '@/lib/email';

/**
 * Account emails (sign-in links, password resets, security notices) sent by the site
 * itself through Resend, so they carry the brand instead of Supabase's plain defaults.
 * Links are one-time token links made with the Supabase admin API, opened through
 * /auth/confirm, so they work on any device. When Resend isn't configured these return
 * 'unavailable' and the caller falls back to Supabase's own email.
 */
export type AuthMailResult = 'sent' | 'no-account' | 'unavailable' | 'failed';

const confirmUrl = (base: string, hash: string, type: string, next: string) =>
  `${base}/auth/confirm?${new URLSearchParams({ token_hash: hash, type, next }).toString()}`;

async function makeLink(kind: 'magiclink' | 'recovery', email: string) {
  const { supabaseAdmin } = await import('@/lib/supabase/admin');
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({ type: kind, email });
  if (error) return { error: error.status === 404 || /not.?found/i.test(error.message) ? ('no-account' as const) : ('failed' as const) };
  const p = data.properties;
  return { hash: p.hashed_token, type: p.verification_type || (kind === 'recovery' ? 'recovery' : 'email'), isNew: p.verification_type === 'signup' };
}

export async function sendBrandedSignIn(email: string, next: string, base: string): Promise<AuthMailResult> {
  if (!emailConfigured()) return 'unavailable';
  const l = await makeLink('magiclink', email);
  if ('error' in l) return l.error ?? 'failed';
  const href = confirmUrl(base, l.hash, l.type, next);
  const html = brandEmail({
    kicker: l.isNew ? 'Your account' : 'Sign in',
    title: l.isNew ? 'Welcome to' : 'Welcome',
    accent: l.isNew ? 'East Africa.' : 'back.',
    bodyHtml: l.isNew
      ? 'Tap the button to confirm your email and sign in. You’ll be able to save places, follow your trip requests and share moments after you travel. The link works once, on any device, and expires in an hour.'
      : 'Tap the button to sign in to East Africa Discover. The link works once, on any device, and expires in an hour.',
    button: { label: l.isNew ? 'Confirm and sign in' : 'Sign in', href },
    footnote: 'Didn’t ask for this? You can ignore this email; nothing happens without the link.',
    to: email, siteUrl: site.url,
  });
  const text = `${l.isNew ? 'Welcome to East Africa Discover.' : 'Welcome back.'}\n\nSign in with this link (it works once and expires in an hour):\n${href}\n\nDidn’t ask for this? You can ignore this email.`;
  const r = await sendEmail({ to: email, subject: l.isNew ? 'Confirm your email for East Africa Discover' : 'Your East Africa Discover sign-in link', text, html });
  return r.sent ? 'sent' : 'failed';
}

export async function sendBrandedReset(email: string, base: string): Promise<AuthMailResult> {
  if (!emailConfigured()) return 'unavailable';
  const l = await makeLink('recovery', email);
  if ('error' in l) return l.error ?? 'failed';
  const href = confirmUrl(base, l.hash, 'recovery', '/reset-password/new');
  const html = brandEmail({
    kicker: 'Password', title: 'Choose a new', accent: 'password.',
    bodyHtml: 'Someone asked to reset the password for this account. Tap the button to choose a new one. The link works once and expires in an hour.',
    button: { label: 'Set new password', href },
    footnote: 'Didn’t ask for this? Ignore this email and your password stays the same.',
    to: email, siteUrl: site.url,
  });
  const text = `Choose a new password with this link (it works once and expires in an hour):\n${href}\n\nDidn’t ask for this? Ignore this email and your password stays the same.`;
  const r = await sendEmail({ to: email, subject: 'Reset your East Africa Discover password', text, html });
  return r.sent ? 'sent' : 'failed';
}

export async function sendPasswordChangedNotice(email: string): Promise<void> {
  if (!emailConfigured()) return;
  const html = brandEmail({
    kicker: 'Security', title: 'Password', accent: 'changed.',
    bodyHtml: `The password for the East Africa Discover account <span style="color:#f7f3ec">${esc(email)}</span> was just changed.`,
    button: { label: 'Review my account', href: `${site.url}/account` },
    footnote: 'Wasn’t you? Reset your password from the sign-in page straight away and contact us.',
    to: email, siteUrl: site.url,
  });
  await sendEmail({ to: email, subject: 'Your East Africa Discover password was changed', text: `The password for your East Africa Discover account was just changed.\n\nWasn’t you? Reset it from ${site.url}/reset-password straight away and contact us.`, html });
}
