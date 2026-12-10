'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth';
import { rateLimit } from '@/lib/guard';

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
