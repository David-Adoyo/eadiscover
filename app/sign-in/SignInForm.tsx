'use client';
import { useActionState, useEffect, useId, useRef, useState } from 'react';
import { track } from '@/lib/track';
import { sendSignInLink, signInWithPassword, type PasswordState, type SignInState } from '@/app/auth/actions';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { announce } from '@/components/ui/Announcer';

const field = 'mt-2 block min-h-12 w-full rounded-[10px] border border-forest-900/20 bg-white px-4 text-base text-charcoal-900 outline-none focus:border-forest-900 focus:shadow-[0_0_0_1px_var(--color-forest-900)]';

export function SignInForm({ next }: { next: string }) {
  const [mode, setMode] = useState<'link' | 'password'>('link');
  if (mode === 'password') return <PasswordForm next={next} onLink={() => setMode('link')} />;
  return <LinkForm next={next} onPassword={() => setMode('password')} />;
}

function LinkForm({ next, onPassword }: { next: string; onPassword: () => void }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(sendSignInLink, { status: 'idle' });
  const id = useId();
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.status === 'sent') { track('sign_in_link_sent'); announce('Check your email for a sign-in link'); done.current?.focus(); } else if (state.message) announce(state.message); }, [state]);
  if (state.status === 'sent')
    return (
      <div ref={done} tabIndex={-1} className="on-dark rounded-[var(--radius-panel)] bg-forest-900 p-7 text-ivory-50 outline-none">
        <p className="display text-[1.75rem]">Check your email</p>
        <p className="mt-3 text-ivory-50/90">We sent a sign-in link to <strong>{state.email}</strong>. Open it to continue. It works once and expires in an hour.</p>
        <p className="mt-4 text-[0.875rem] text-ivory-50/75">Nothing arrived after a few minutes? Check your spam folder, then try again.</p>
      </div>
    );
  return (
    <form action={action} noValidate className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <div aria-hidden className="absolute left-[-9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <div>
        <label htmlFor={`${id}-email`} className="text-[0.8125rem] font-medium text-forest-900">Email address</label>
        <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" required defaultValue={state.email} aria-invalid={state.status === 'error'} aria-describedby={state.status === 'error' ? `${id}-err` : undefined} className={field} placeholder="name@example.com" />
        {state.status === 'error' && <p id={`${id}-err`} className="mt-1.5 text-[0.8125rem] text-error">{state.message}</p>}
      </div>
      <Button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Email me a sign-in link'}</Button>
      <p className="text-[0.8125rem] text-stone-600">No password needed. If you’re new, this creates your account.</p>
      <button type="button" onClick={onPassword} className="justify-self-start text-[0.875rem] font-medium text-forest-900 underline underline-offset-4">Sign in with a password instead</button>
    </form>
  );
}

function PasswordForm({ next, onLink }: { next: string; onLink: () => void }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(signInWithPassword, { status: 'idle' });
  const id = useId();
  useEffect(() => { if (state.message) announce(state.message); }, [state]);
  return (
    <form action={action} noValidate className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor={`${id}-email`} className="text-[0.8125rem] font-medium text-forest-900">Email address</label>
        <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="username" required defaultValue={state.email} className={field} placeholder="name@example.com" />
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3"><label htmlFor={`${id}-pw`} className="text-[0.8125rem] font-medium text-forest-900">Password</label><Link href="/reset-password" className="text-[0.8125rem] font-medium text-forest-900 underline underline-offset-4">Forgot password?</Link></div>
        <input id={`${id}-pw`} name="password" type="password" autoComplete="current-password" required aria-invalid={state.status === 'error'} aria-describedby={state.status === 'error' ? `${id}-err` : undefined} className={field} />
        {state.status === 'error' && <p id={`${id}-err`} className="mt-1.5 text-[0.8125rem] text-error">{state.message}</p>}
      </div>
      <Button type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</Button>
      <p className="text-[0.8125rem] text-stone-600">Passwords are for people who have set one in their account. Everyone can use a sign-in link.</p>
      <button type="button" onClick={onLink} className="justify-self-start text-[0.875rem] font-medium text-forest-900 underline underline-offset-4">Email me a sign-in link instead</button>
    </form>
  );
}
