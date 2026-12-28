'use client';
import { useActionState, useEffect, useMemo, useRef, useState } from 'react';
import { announce } from '@/components/ui/Announcer';
import { Button } from '@/components/ui/Button';
import { contactMessage, findContacts } from '@/lib/contactGuard';
import { sendMessage, type SendState } from '@/app/messages/actions';

/** Message box that checks for contact details as you type, so nothing is refused by surprise. */
export function Composer({ kind, id, to }: { kind: string; id: string; to: string }) {
  const [state, run, pending] = useActionState<SendState, FormData>(sendMessage, { status: 'idle' });
  const [text, setText] = useState('');
  const ref = useRef<HTMLFormElement>(null);
  const hits = useMemo(() => findContacts(text), [text]);
  useEffect(() => {
    if (state.message) announce(state.message);
    if (state.status === 'ok') { setText(''); ref.current?.reset(); }
  }, [state]);
  const warn = hits.length ? contactMessage(hits) : null;
  return (
    <form ref={ref} action={run} className="grid gap-3">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      <label htmlFor="msg-body" className="text-[0.875rem] font-semibold text-forest-900">Message {to}</label>
      <textarea id="msg-body" name="body" rows={4} maxLength={2000} required value={text} onChange={(e) => setText(e.target.value)}
        aria-invalid={!!warn} aria-describedby="msg-rule msg-warn"
        className={`w-full rounded-[var(--radius-card)] border bg-paper p-4 text-[1rem] leading-relaxed text-charcoal-900 outline-none focus:border-ochre-500 ${warn ? 'border-error' : 'border-forest-900/15'}`} />
      <p id="msg-rule" className="text-[0.8125rem] text-stone-600">Phone numbers, email addresses, links, social handles and payment details can’t be shared. Keep every booking and payment here, so you’re covered by our protection.</p>
      <p id="msg-warn" aria-live="polite" className="text-[0.875rem] text-error">{warn ? `Found: ${[...new Set(hits.map((h) => `“${h.match}”`))].slice(0, 3).join(', ')}. ${warn}` : ''}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending || !!warn || !text.trim()}>{pending ? 'Sending…' : 'Send message'}</Button>
        <span className="text-[0.8125rem] text-stone-600 tabular-nums">{text.length}/2000</span>
        {state.message && !warn && <p role={state.status === 'error' ? 'alert' : 'status'} className={`text-[0.875rem] ${state.status === 'error' ? 'text-error' : 'text-forest-900'}`}>{state.message}</p>}
      </div>
    </form>
  );
}
