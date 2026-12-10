'use client';
import { useEffect, useState } from 'react';
import { site, type Currency } from '@/config/site';

/** Preference only: no prices are shown until partners publish real ones. */
export function CurrencySelect() {
  const [cur, setCur] = useState<Currency>('USD');
  useEffect(() => { const v = localStorage.getItem('ead:currency') as Currency | null; if (v && site.currencies.includes(v)) setCur(v); }, []);
  return (
    <label className="inline-flex items-center gap-3 text-[0.875rem] text-stone-600">
      Currency
      <span className="relative">
        <select
          value={cur}
          onChange={(e) => { const v = e.target.value as Currency; setCur(v); localStorage.setItem('ead:currency', v); }}
          className="min-h-11 appearance-none rounded-[10px] border border-forest-900/15 bg-sand-100 py-2 pl-3 pr-9 text-forest-900 outline-none focus-visible:border-forest-900"
        >
          {site.currencies.map((c) => <option key={c} value={c} className="text-charcoal-900">{c}</option>)}
        </select>
        <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2" aria-hidden><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </span>
    </label>
  );
}
