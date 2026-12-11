'use client';
import { useActionState, useEffect, useId, useRef } from 'react';
import { requestPasswordReset, type ResetState } from '@/app/auth/actions';
import { Button } from '@/components/ui/Button';
import { announce } from '@/components/ui/Announcer';
import { fieldCls, labelCls } from '@/components/account/fields';

export function ResetForm() {
  const [state, action, pending] = useActionState<ResetState, FormData>(requestPasswordReset, { status: 'idle' });
  const id = useId();
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.status === 'sent') { announce('Check your email for a reset link'); done.current?.focus(); } else if (state.message) announce(state.message); }, [state]);
  if (state.status === 'sent')
    return (
      <div ref={done} tabIndex={-1} className="on-dark rounded-[var(--radius-panel)] bg-forest-900 p-7 text-ivory-50 outline-none">
        <p className="display text-[1.75rem]">Check your email</p>
        <p className="mt-3 text-ivory-50/90">If there’s an account for <strong>{state.email}</strong>, we’ve sent a link to choose a new password. Open it in this browser. It works once and expires in an hour.</p>
        <p className="mt-4 text-[0.875rem] text-ivory-50/75">Nothing arrived after a few minutes? Check your spam folder, or sign in with an email link instead.</p>
      </div>
    );
  return (
    <form action={action} noValidate className="grid gap-4">
      <div aria-hidden className="absolute left-[-9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <div>
        <label htmlFor={`${id}-email`} className={labelCls}>Email address</label>
        <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" required defaultValue={state.email} aria-invalid={state.status === 'error'} aria-describedby={state.status === 'error' ? `${id}-err` : undefined} className={fieldCls} placeholder="name@example.com" />
        {state.status === 'error' && <p id={`${id}-err`} className="mt-1.5 text-[0.8125rem] text-error">{state.message}</p>}
      </div>
      <Button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Email me a reset link'}</Button>
    </form>
  );
}
