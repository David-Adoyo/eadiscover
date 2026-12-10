'use client';
import { useState } from 'react';
import { fieldCls, labelCls } from '@/components/account/fields';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
type Row = { label: string; months: number[]; min: string; max: string; price: string; park: string };
export type TierIn = { label: string; months: number[]; min: number; max: number | null; price: number; park: number };
const major = (m: number) => String(m / 100);
const small = 'rounded-full px-3 py-1.5 text-[0.8125rem] font-medium text-forest-900 hover:bg-sand-200';

/** Price rows by season and group size. Amounts are typed in major units; the server converts them. */
export function PriceEditor({ initial, currency }: { initial: TierIn[]; currency: string }) {
  const [rows, setRows] = useState<Row[]>(initial.map((t) => ({ label: t.label, months: t.months, min: String(t.min), max: t.max == null ? '' : String(t.max), price: major(t.price), park: major(t.park) })));
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const toggle = (i: number, m: number) => set(i, { months: rows[i]!.months.includes(m) ? rows[i]!.months.filter((x) => x !== m) : [...rows[i]!.months, m].sort((a, b) => a - b) });
  return (
    <fieldset className="grid gap-4 rounded-[var(--radius-card)] bg-paper p-5">
      <legend className="px-1 text-[0.9375rem] font-semibold text-forest-900">Prices by season and group size</legend>
      <p className="text-[0.875rem] text-stone-600">Optional. Add a row for each price you charge, per person ({currency}). Leave months empty for all year. When a traveller books, we use the row that matches their month and group size; if none matches, they can only send an enquiry.</p>
      <input type="hidden" name="price_tiers" value={JSON.stringify(rows.map((r) => ({ ...r, min: r.min || '1', max: r.max || null })))} />
      <ol className="grid gap-4">
        {rows.map((r, i) => {
          const id = `pt${i}`;
          return (
            <li key={i} className="rounded-[var(--radius-card)] border border-forest-900/15 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.875rem] font-semibold text-forest-900">Price {i + 1}</p>
                <button type="button" className={small} onClick={() => setRows((x) => x.filter((_, j) => j !== i))} aria-label={`Remove price ${i + 1}`}>Remove</button>
              </div>
              <div className="mt-3"><label htmlFor={`${id}l`} className={labelCls}>Name</label><input id={`${id}l`} maxLength={60} placeholder="e.g. High season" value={r.label} onChange={(e) => set(i, { label: e.target.value })} className={fieldCls} /></div>
              <fieldset className="mt-3">
                <legend className={labelCls}>Months</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {MONTHS.map((m, k) => {
                    const on = r.months.includes(k + 1);
                    return <button key={m} type="button" aria-pressed={on} onClick={() => toggle(i, k + 1)} className={`min-h-9 rounded-full px-3 text-[0.8125rem] font-medium ${on ? 'bg-forest-900 text-ivory-50' : 'bg-sand-100 text-forest-900 hover:bg-sand-200'}`}>{m}</button>;
                  })}
                </div>
              </fieldset>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div><label htmlFor={`${id}a`} className={labelCls}>Group from</label><input id={`${id}a`} type="number" min={1} max={500} value={r.min} onChange={(e) => set(i, { min: e.target.value })} className={fieldCls} /></div>
                <div><label htmlFor={`${id}b`} className={labelCls}>Group to</label><input id={`${id}b`} type="number" min={1} max={500} placeholder="Any" value={r.max} onChange={(e) => set(i, { max: e.target.value })} className={fieldCls} /></div>
                <div><label htmlFor={`${id}p`} className={labelCls}>Price per person</label><input id={`${id}p`} inputMode="decimal" required value={r.price} onChange={(e) => set(i, { price: e.target.value })} className={fieldCls} /></div>
                <div><label htmlFor={`${id}k`} className={labelCls}>Of which park fees</label><input id={`${id}k`} inputMode="decimal" value={r.park} onChange={(e) => set(i, { park: e.target.value })} className={fieldCls} /></div>
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setRows((r) => [...r, { label: '', months: [], min: '1', max: '', price: '', park: '0' }])} className="press justify-self-start rounded-full bg-sand-200 px-5 py-2.5 text-[0.9375rem] font-medium text-forest-900 hover:bg-sand-300">Add a price</button>
    </fieldset>
  );
}
