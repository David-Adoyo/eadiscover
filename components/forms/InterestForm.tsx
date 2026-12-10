'use client';
import { useActionState, useEffect, useId, useRef } from 'react';
import { submitForm, type FormState } from '@/app/actions';
import { Button } from '@/components/ui/Button';
import { announce } from '@/components/ui/Announcer';

const DEFAULT_CONSENT = 'Email me about this. I can unsubscribe at any time.';
type Props = { kind?: 'interest' | 'newsletter' | 'enquiry'; topic: string; cta?: string; tone?: 'light' | 'dark'; withName?: boolean; withMessage?: boolean; consentLabel?: string; messageLabel?: string };

export function InterestForm({ kind = 'interest', topic, cta = 'Keep me posted', tone = 'light', withName, withMessage, consentLabel, messageLabel = 'What are you hoping for?' }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitForm, { status: 'idle' });
  const id = useId();
  const ok = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.message) announce(state.message); if (state.status === 'ok') ok.current?.focus(); }, [state]);
  const dark = tone === 'dark';
  const field = `mt-2 block min-h-12 w-full rounded-[10px] border px-4 text-base outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] ${dark ? 'border-ivory-50/25 bg-forest-950/40 text-ivory-50 placeholder:text-ivory-50/45 focus:border-ochre-500 focus:shadow-[0_0_0_1px_var(--color-ochre-500)]' : 'border-forest-900/20 bg-white text-charcoal-900 placeholder:text-stone-600/70 focus:border-forest-900 focus:shadow-[0_0_0_1px_var(--color-forest-900)]'}`;
  const label = `text-[0.8125rem] font-medium ${dark ? 'text-ivory-50/85' : 'text-forest-900'}`;
  const err = `mt-1.5 text-[0.8125rem] ${dark ? 'text-ochre-300' : 'text-error'}`;

  if (state.status === 'ok')
    return (
      <p ref={ok} tabIndex={-1} className={`flex items-start gap-3 text-lead outline-none ${dark ? 'text-ivory-50' : 'text-forest-900'}`}>
        <svg viewBox="0 0 24 24" className="mt-1 h-5 w-5 shrink-0 text-ochre-500" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {state.message}
      </p>
    );

  return (
    <form action={action} noValidate className="grid gap-4">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="topic" value={topic} />
      <div aria-hidden className="absolute left-[-9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={`grid gap-4 ${withName ? 'sm:grid-cols-2' : ''}`}>
        {withName && (
          <div>
            <label htmlFor={`${id}-name`} className={label}>Your name</label>
            <input id={`${id}-name`} name="name" autoComplete="name" defaultValue={state.values?.name} className={field} />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-email`} className={label}>Email address</label>
          <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" required defaultValue={state.values?.email} aria-invalid={!!state.fieldErrors?.email} aria-describedby={state.fieldErrors?.email ? `${id}-email-err` : undefined} className={field} placeholder="name@example.com" />
          {state.fieldErrors?.email && <p id={`${id}-email-err`} className={err}>{state.fieldErrors.email}</p>}
        </div>
      </div>
      {withMessage && (
        <div>
          <label htmlFor={`${id}-msg`} className={label}>{messageLabel} <span className="font-normal opacity-75">(optional)</span></label>
          <textarea id={`${id}-msg`} name="message" rows={3} className={`${field} py-3`} />
        </div>
      )}
      <div>
        <label className={`flex min-h-11 cursor-pointer items-start gap-3 text-[0.875rem] leading-snug ${dark ? 'text-ivory-50/80' : 'text-stone-600'}`}>
          <input type="checkbox" name="consent" className={`mt-0.5 h-5 w-5 shrink-0 rounded-[2px] ${dark ? 'accent-ochre-500' : 'accent-forest-900'}`} aria-invalid={!!state.fieldErrors?.consent} aria-describedby={state.fieldErrors?.consent ? `${id}-c-err` : undefined} />
          <span>{consentLabel ?? DEFAULT_CONSENT}</span>
          <input type="hidden" name="consent_text" value={consentLabel ?? DEFAULT_CONSENT} />
        </label>
        {state.fieldErrors?.consent && <p id={`${id}-c-err`} className={err}>{state.fieldErrors.consent}</p>}
      </div>
      {state.status === 'error' && state.message && <p className={err} role="alert">{state.message}</p>}
      <div><Button type="submit" variant={dark ? 'ochre' : 'primary'} arrow loading={pending}>{cta}</Button></div>
    </form>
  );
}
