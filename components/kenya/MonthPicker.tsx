'use client';
import { useEffect, useRef, useState } from 'react';
import type { MonthKind } from '@/lib/content/kenya';

type M = { m: string; short: string; kind: MonthKind; note: string; migration?: boolean };
const tone: Record<MonthKind, string> = { dry: 'bg-ochre-200', long: 'bg-forest-300', short: 'bg-forest-200' };
const labels: Record<MonthKind, string> = { dry: 'Dry season', long: 'Long rains', short: 'Short rains' };

/** Twelve-month strip. Opens on the current month in East Africa; arrow keys move between months. */
export function MonthPicker({ months }: { months: M[] }) {
  const [sel, setSel] = useState(0);
  const [today, setToday] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const m = Number(new Intl.DateTimeFormat('en-GB', { month: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date())) - 1;
    setSel(m);
    setToday(m);
  }, []);
  const cur = months[sel]!;
  const move = (i: number) => { const n = (i + 12) % 12; setSel(n); refs.current[n]?.focus(); };
  return (
    <div>
      <div role="tablist" aria-label="Month" className="grid grid-cols-6 gap-1.5 md:grid-cols-12">
        {months.map((mo, i) => (
          <button
            key={mo.m}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`month-tab-${i}`}
            aria-selected={sel === i}
            aria-controls="month-panel"
            tabIndex={sel === i ? 0 : -1}
            onClick={() => setSel(i)}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') move(i + 1); else if (e.key === 'ArrowLeft') move(i - 1); }}
            className={`press group relative flex h-24 flex-col justify-between rounded-[var(--radius-card)] p-2.5 text-left transition-[transform,box-shadow] duration-[var(--duration-base)] md:h-32 ${tone[mo.kind]} ${sel === i ? 'shadow-[0_0_0_2px_var(--color-forest-900)]' : 'hover:-translate-y-0.5'}`}
          >
            <span className="text-[0.875rem] font-semibold text-forest-900">{mo.short}</span>
            {mo.migration && <span className="inline-flex items-center gap-1 text-[0.6875rem] font-medium text-forest-900"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-forest-900" /><span className="hidden md:inline">Crossings</span><span className="sr-only md:hidden">Crossings likely</span></span>}
            <span className="sr-only">{labels[mo.kind]}</span>
          </button>
        ))}
      </div>
      <div id="month-panel" role="tabpanel" aria-labelledby={`month-tab-${sel}`} aria-live="polite" className="mt-4 grid gap-6 rounded-[var(--radius-panel)] bg-ivory-50 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:p-9">
        <div>
          <p className="text-[0.875rem] text-stone-600">{sel === today ? 'This month' : 'Selected month'}</p>
          <p className="display mt-1 text-display-md text-forest-900">{cur.m}</p>
        </div>
        <div>
          <p className="inline-flex items-center gap-2 text-[0.875rem] font-medium text-forest-900"><span aria-hidden className={`h-3 w-3 rounded-full ${tone[cur.kind]}`} />{labels[cur.kind]}{cur.migration && <> · Mara crossings likely</>}</p>
          <p className="mt-3 max-w-[52ch] text-lead text-charcoal-900">{cur.note}</p>
        </div>
      </div>
    </div>
  );
}
