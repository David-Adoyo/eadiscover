'use client';
import { useEffect, useRef, useState } from 'react';
import type { PriceTier } from '@/lib/commerce/pricing';
import { pickTier } from '@/lib/commerce/pricing';
import { approx, convert, useFx } from '@/lib/fxClient';

const fmt = (m: number, c: string) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, maximumFractionDigits: m % 100 ? 2 : 0 }).format(m / 100);

/** Shows the price for the date and group size chosen in the surrounding form. */
export function PriceHint({ tiers, currency, dates }: { tiers: PriceTier[]; currency: string; dates: Record<string, string> }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<{ month: number | null; pax: number }>({ month: null, pax: 2 });
  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!form) return;
    const read = () => {
      const fd = new FormData(form);
      const d = String(fd.get('start_date') || dates[String(fd.get('availability_id') || '')] || '');
      setState({ month: /^\d{4}-\d{2}/.test(d) ? Number(d.slice(5, 7)) : null, pax: Number(fd.get('travellers')) || 1 });
    };
    read();
    form.addEventListener('input', read); form.addEventListener('change', read);
    return () => { form.removeEventListener('input', read); form.removeEventListener('change', read); };
  }, [dates]);
  const t = state.month ? pickTier(tiers, state.month, state.pax) : null;
  const fx = useFx();
  const conv = t && fx.cur !== currency ? convert(t.price * state.pax, currency, fx.cur, fx.rates) : null;
  return (
    <p ref={ref} aria-live="polite" className="rounded-[var(--radius-card)] bg-paper p-3 text-[0.875rem] text-charcoal-900">
      {!state.month ? 'Choose a date to see your price.'
        : t ? <><strong className="text-forest-900">{fmt(t.price * state.pax, currency)}</strong>{conv != null && ` (≈ ${approx(conv, fx.cur)})`} for {state.pax} ({fmt(t.price, currency)} each, {t.label}){t.park ? `, including ${fmt(t.park * state.pax, currency)} park fees` : ''}.</>
        : 'No set price for that month and group size. Send an enquiry instead.'}
    </p>
  );
}
