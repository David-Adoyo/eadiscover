'use client';
import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import { announce } from '@/components/ui/Announcer';
import { Button } from '@/components/ui/Button';

type R = { status: 'idle' | 'ok' | 'error'; message?: string };
/** Small wrapper for signed-in forms backed by a server action: pending state, result message, announcement. */
export function ActionForm({ action, children, submit, className = 'grid gap-4', resetOnOk = false }: { action: (p: R, fd: FormData) => Promise<R>; children: ReactNode; submit: string; className?: string; resetOnOk?: boolean }) {
  const [state, run, pending] = useActionState<R, FormData>(action, { status: 'idle' });
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.message) announce(state.message); if (resetOnOk && state.status === 'ok') ref.current?.reset(); }, [state, resetOnOk]);
  return (
    <form ref={ref} action={run} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>{pending ? 'Saving…' : submit}</Button>
        {state.message && <p role={state.status === 'error' ? 'alert' : 'status'} className={`text-[0.875rem] ${state.status === 'error' ? 'text-error' : 'text-forest-900'}`}>{state.message}</p>}
      </div>
    </form>
  );
}

export const fieldCls = 'mt-2 block min-h-12 w-full rounded-[10px] border border-forest-900/20 bg-white px-4 text-base text-charcoal-900 outline-none focus:border-forest-900 focus:shadow-[0_0_0_1px_var(--color-forest-900)]';
export const labelCls = 'text-[0.8125rem] font-medium text-forest-900';
