'use client';
import { useState } from 'react';
import { fieldCls, labelCls } from '@/components/account/fields';

type Opt = { key: string; name: string; country: string };
type Stop = { d1: string; d2: string; place: string; name: string; title: string; body: string; stay: string; meals: string };
export type RouteIn = { d1: number; d2: number | null; place: string | null; name: string; title: string; body: string; stay: string; meals: string };

const blank = (d: number): Stop => ({ d1: String(d), d2: '', place: '', name: '', title: '', body: '', stay: '', meals: '' });
const small = 'rounded-full px-3 py-1.5 text-[0.8125rem] font-medium text-forest-900 hover:bg-sand-200 disabled:opacity-40';

/** Day-by-day route: where the trip goes, where guests sleep, what's included each day. Saved as JSON in one hidden field. */
export function RouteEditor({ initial, places }: { initial: RouteIn[]; places: Opt[] }) {
  const [stops, setStops] = useState<Stop[]>(initial.map((s) => ({ d1: String(s.d1), d2: s.d2 ? String(s.d2) : '', place: s.place ?? '', name: s.name, title: s.title, body: s.body, stay: s.stay, meals: s.meals })));
  const set = (i: number, k: keyof Stop, v: string) => setStops((s) => s.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, by: number) => setStops((s) => { const n = [...s]; const [x] = n.splice(i, 1); n.splice(i + by, 0, x!); return n; });
  const next = () => stops.reduce((m, s) => Math.max(m, Number(s.d2 || s.d1) || 0), 0) + 1;
  const countries = [...new Set(places.map((p) => p.country))];
  return (
    <fieldset className="grid gap-4 rounded-[var(--radius-card)] bg-paper p-5">
      <legend className="px-1 text-[0.9375rem] font-semibold text-forest-900">Route, day by day</legend>
      <p className="text-[0.875rem] text-stone-600">Add each place you take guests, in order. Pick from our destinations where you can: your trip then appears on that destination’s page.</p>
      <input type="hidden" name="itinerary" value={JSON.stringify(stops.map((s) => ({ ...s, d1: Number(s.d1), d2: s.d2 ? Number(s.d2) : null, place: s.place || null })))} />
      {stops.length === 0 && <p className="text-[0.9375rem] text-charcoal-900">No stops yet.</p>}
      <ol className="grid gap-4">
        {stops.map((s, i) => {
          const id = `rt${i}`;
          return (
            <li key={i} className="rounded-[var(--radius-card)] border border-forest-900/15 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.875rem] font-semibold text-forest-900">Stop {i + 1}</p>
                <div className="flex gap-1">
                  <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move stop ${i + 1} up`}>Up</button>
                  <button type="button" className={small} disabled={i === stops.length - 1} onClick={() => move(i, 1)} aria-label={`Move stop ${i + 1} down`}>Down</button>
                  <button type="button" className={small} onClick={() => setStops((x) => x.filter((_, j) => j !== i))} aria-label={`Remove stop ${i + 1}`}>Remove</button>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[6rem_6rem_1fr]">
                <div><label htmlFor={`${id}a`} className={labelCls}>From day</label><input id={`${id}a`} type="number" min={1} max={60} required value={s.d1} onChange={(e) => set(i, 'd1', e.target.value)} className={fieldCls} /></div>
                <div><label htmlFor={`${id}b`} className={labelCls}>To day</label><input id={`${id}b`} type="number" min={1} max={60} value={s.d2} onChange={(e) => set(i, 'd2', e.target.value)} className={fieldCls} /></div>
                <div><label htmlFor={`${id}p`} className={labelCls}>Destination</label>
                  <select id={`${id}p`} value={s.place} onChange={(e) => set(i, 'place', e.target.value)} className={fieldCls}>
                    <option value="">Somewhere else (type it below)</option>
                    {countries.map((c) => <optgroup key={c} label={c}>{places.filter((p) => p.country === c).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</optgroup>)}
                  </select></div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><label htmlFor={`${id}n`} className={labelCls}>Place name {s.place ? '(optional detail)' : ''}</label><input id={`${id}n`} maxLength={120} placeholder={s.place ? 'e.g. Olare Motorogi Conservancy' : 'e.g. Nairobi'} value={s.name} onChange={(e) => set(i, 'name', e.target.value)} className={fieldCls} /></div>
                <div><label htmlFor={`${id}t`} className={labelCls}>Headline</label><input id={`${id}t`} maxLength={140} placeholder="e.g. Game drives on the Mara plains" value={s.title} onChange={(e) => set(i, 'title', e.target.value)} className={fieldCls} /></div>
                <div><label htmlFor={`${id}s`} className={labelCls}>Where guests stay</label><input id={`${id}s`} maxLength={160} placeholder="e.g. Tented camp, en-suite" value={s.stay} onChange={(e) => set(i, 'stay', e.target.value)} className={fieldCls} /></div>
                <div><label htmlFor={`${id}m`} className={labelCls}>Meals included</label><input id={`${id}m`} maxLength={80} placeholder="e.g. Breakfast, lunch, dinner" value={s.meals} onChange={(e) => set(i, 'meals', e.target.value)} className={fieldCls} /></div>
              </div>
              <div className="mt-3"><label htmlFor={`${id}d`} className={labelCls}>What happens</label><textarea id={`${id}d`} rows={3} maxLength={2000} value={s.body} onChange={(e) => set(i, 'body', e.target.value)} className={`${fieldCls} py-3`} /></div>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setStops((s) => [...s, blank(next())])} className="press justify-self-start rounded-full bg-sand-200 px-5 py-2.5 text-[0.9375rem] font-medium text-forest-900 hover:bg-sand-300">Add a stop</button>
    </fieldset>
  );
}
