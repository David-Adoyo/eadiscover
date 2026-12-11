'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth';
import { rateLimit } from '@/lib/guard';
import { after } from 'next/server';
import { sendBrandedSignIn, sendBrandedReset, sendPasswordChangedNotice } from '@/lib/authMail';

export type SignInState = { status: 'idle' | 'sent' | 'error'; message?: string; email?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function sendSignInLink(_prev: SignInState, fd: FormData): Promise<SignInState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  const next = safeNext(fd.get('next'));
  if (!EMAIL.test(email)) return { status: 'error', message: 'Enter an email address like name@example.com', email };
  if (fd.get('company')) return { status: 'sent', email };
  if (!(await rateLimit('signin-ip', 10, 3600)) || !(await rateLimit('signin-email', 3, 900, email))) return { status: 'error', email, message: 'Too many sign-in emails have been requested. Please try again a little later.' };
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('x-forwarded-host') ?? h.get('host')}`;
  const branded = await sendBrandedSignIn(email, next, origin);
  if (branded === 'sent') return { status: 'sent', email };
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: true } });
  if (error) {
    const limited = error.status === 429 || /rate|limit/i.test(error.message);
    return { status: 'error', email, message: limited ? 'Too many sign-in emails have been sent in the last hour. Please try again a little later.' : 'We couldn’t send the email just now. Please try again in a moment.' };
  }
  return { status: 'sent', email };
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect('/');
}

export type PasswordState = { status: 'idle' | 'error' | 'ok'; message?: string; email?: string };

/** Email and password sign-in, for people who have set a password on their account. */
export async function signInWithPassword(_prev: PasswordState, fd: FormData): Promise<PasswordState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  const password = String(fd.get('password') ?? '').slice(0, 200);
  const next = safeNext(fd.get('next'));
  if (!EMAIL.test(email) || !password) return { status: 'error', email, message: 'Enter your email address and password.' };
  if (!(await rateLimit('pw-ip', 20, 3600)) || !(await rateLimit('pw-email', 6, 900, email))) return { status: 'error', email, message: 'Too many attempts. Please wait 15 minutes, or use a sign-in link instead.' };
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { status: 'error', email, message: 'That email and password don’t match. Try again, or use a sign-in link.' };
  redirect(next);
}

/** Set or change the signed-in person's password. */
export async function setPassword(_prev: PasswordState, fd: FormData): Promise<PasswordState> {
  const pw = String(fd.get('password') ?? '');
  const again = String(fd.get('confirm') ?? '');
  if (pw.length < 12 || pw.length > 128) return { status: 'error', message: 'Use at least 12 characters.' };
  if (pw !== again) return { status: 'error', message: 'The two passwords don’t match.' };
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) return { status: 'error', message: 'Please sign in again.' };
  if (!(await rateLimit('pw-set', 5, 3600, data.user.id))) return { status: 'error', message: 'Too many changes. Please try again later.' };
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) return { status: 'error', message: /weak|pwned|leak/i.test(error.message) ? 'That password is too easy to guess or has appeared in a data breach. Choose another.' : 'We couldn’t save your password. Please try again.' };
  const who = data.user.email;
  if (who) after(() => sendPasswordChangedNotice(who));
  return { status: 'ok', message: 'Password saved. You can now sign in with your email and password.' };
}

export type ResetState = { status: 'idle' | 'sent' | 'error'; message?: string; email?: string };

/** Email a password-reset link. The answer is the same whether or not an account exists. */
export async function requestPasswordReset(_prev: ResetState, fd: FormData): Promise<ResetState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  if (!EMAIL.test(email)) return { status: 'error', message: 'Enter an email address like name@example.com', email };
  if (fd.get('company')) return { status: 'sent', email };
  if (!(await rateLimit('reset-ip', 10, 3600)) || !(await rateLimit('reset-email', 3, 3600, email))) return { status: 'error', email, message: 'Too many reset emails have been requested. Please try again later.' };
  const h = await headers();
  const origin = `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('x-forwarded-host') ?? h.get('host')}`;
  const branded = await sendBrandedReset(email, origin);
  if (branded === 'sent' || branded === 'no-account') return { status: 'sent', email };
  const sb = await supabaseServer();
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/reset-password/new')}` });
  if (error && (error.status === 429 || /rate|limit/i.test(error.message))) return { status: 'error', email, message: 'Too many emails have been sent in the last hour. Please try again a little later.' };
  return { status: 'sent', email };
}
