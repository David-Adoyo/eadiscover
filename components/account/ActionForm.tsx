'use client';
import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import { announce } from '@/components/ui/Announcer';
import { Button } from '@/components/ui/Button';
import { track } from '@/lib/track';

type R = { status: 'idle' | 'ok' | 'error'; message?: string };
/** Small wrapper for signed-in forms backed by a server action: pending state, result message, announcement. */
export function ActionForm({ action, children, submit, className = 'grid gap-4', resetOnOk = false, event }: { action: (p: R, fd: FormData) => Promise<R>; children: ReactNode; submit: string; className?: string; resetOnOk?: boolean; event?: string }) {
  const [state, run, pending] = useActionState<R, FormData>(action, { status: 'idle' });
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.message) announce(state.message); if (state.status === 'ok') { if (event) track(event); if (resetOnOk) ref.current?.reset(); } }, [state, resetOnOk, event]);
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

