'use client';
import { useEffect } from 'react';
import { site, type Currency } from '@/config/site';
import type { Rates } from '@/lib/fx';
import { approx, convert, setCurrency, setRates, useFx } from '@/lib/fxClient';

/** Hands the page's exchange rates to every converted price on it. Renders nothing. */
export function FxRates({ rates }: { rates: Rates | null }) {
  useEffect(() => setRates(rates), [rates]);
  return null;
}

/** "≈ €1,930" next to a partner's price, in the visitor's currency. Hidden when it's the same currency or rates are unavailable. */
export function Converted({ minor, currency, className = '', prefix = '≈ ', suffix = '' }: { minor: number; currency: string; className?: string; prefix?: string; suffix?: string }) {
  const { cur, rates } = useFx();
  const v = cur === currency ? null : convert(minor, currency, cur, rates);
  if (v == null) return null;
  return <span className={className}>{prefix}{approx(v, cur)}{suffix}</span>;
}

/** Compact currency switcher for places that show prices. */
export function CurrencyPicker({ id, label = 'Show prices in', className = '' }: { id: string; label?: string; className?: string }) {
  const { cur } = useFx();
  return (
    <label htmlFor={id} className={`inline-flex items-center gap-2 text-[0.875rem] text-stone-600 ${className}`}>
      {label}
      <select id={id} value={cur} onChange={(e) => setCurrency(e.target.value as Currency)} className="min-h-10 rounded-[10px] border border-forest-900/15 bg-white px-2 text-forest-900 outline-none focus-visible:border-forest-900">
        {site.currencies.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  );
}

/** Source line required by the rates provider's terms, plus a plain warning. */
export function FxNote({ rates, payCurrency, className = '' }: { rates: Rates | null; payCurrency?: string; className?: string }) {
  const { cur } = useFx();
  if (!rates || (payCurrency && cur === payCurrency)) return null;
  const day = rates.updated ? new Date(rates.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  return (
    <p className={`text-[0.75rem] leading-snug text-stone-600 ${className}`}>
      Converted amounts are a guide, at mid-market rates{day ? ` from ${day}` : ''}{payCurrency ? `. You pay in ${payCurrency}` : ''}. <a href="https://www.exchangerate-api.com" rel="noopener" target="_blank" className="underline underline-offset-2">Rates by Exchange Rate API</a>
    </p>
  );
}
