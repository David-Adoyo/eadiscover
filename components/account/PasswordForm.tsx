'use client';
import { useActionState, useEffect, useId, useRef } from 'react';
import { setPassword, type PasswordState } from '@/app/auth/actions';
import { announce } from '@/components/ui/Announcer';
import { fieldCls, labelCls } from '@/components/account/fields';

export function PasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(setPassword, { status: 'idle' });
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.message) announce(state.message); if (state.status === 'ok') form.current?.reset(); }, [state]);
  return (
    <form ref={form} action={action} noValidate className="grid gap-4 sm:grid-cols-2">
      <input type="text" name="username" autoComplete="username" hidden readOnly />
      <div><label htmlFor={`${id}-a`} className={labelCls}>New password</label><input id={`${id}-a`} name="password" type="password" autoComplete="new-password" minLength={12} required className={fieldCls} aria-describedby={`${id}-h`} /></div>
      <div><label htmlFor={`${id}-b`} className={labelCls}>Type it again</label><input id={`${id}-b`} name="confirm" type="password" autoComplete="new-password" minLength={12} required className={fieldCls} /></div>
      <p id={`${id}-h`} className="text-[0.8125rem] text-stone-600 sm:col-span-2">At least 12 characters. A password manager can create one for you. You can still sign in with an email link at any time.</p>
      {state.message && <p role="status" className={`text-[0.875rem] sm:col-span-2 ${state.status === 'error' ? 'text-error' : 'text-forest-900'}`}>{state.message}</p>}
      <div className="sm:col-span-2"><button disabled={pending} className="press inline-flex min-h-11 items-center rounded-full bg-forest-900 px-6 font-medium text-ivory-50 disabled:opacity-60">{pending ? 'Saving…' : 'Save password'}</button></div>
    </form>
  );
}
