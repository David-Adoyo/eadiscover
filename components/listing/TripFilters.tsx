'use client';
import Link from 'next/link';
import { track } from '@/lib/track';
import dynamic from 'next/dynamic';
import { useRef, useState, type ReactNode } from 'react';

const Sheet = dynamic(() => import('@/components/ui/Sheet').then((m) => m.Sheet), { ssr: false });

export type FilterField = { id: string; name: string; label: string; value: string; any: string; groups: { label?: string; options: [string, string][] }[] };

const fieldCls = 'mt-1.5 block min-h-12 w-full rounded-full border border-forest-900/15 bg-paper px-5 text-[0.9375rem] text-charcoal-900 outline-none focus:border-forest-900 focus:shadow-[0_0_0_1px_var(--color-forest-900)]';

function Fields({ fields, prefix }: { fields: FilterField[]; prefix: string }) {
  return (
    <>
      {fields.map((f) => (
        <div key={f.id}>
          <label htmlFor={`${prefix}${f.id}`} className="pl-5 text-[0.8125rem] font-medium text-forest-900">{f.label}</label>
          <select id={`${prefix}${f.id}`} name={f.name} defaultValue={f.value} className={fieldCls} onChange={(e) => { track('filter_used', { filter: f.name }); if (prefix === 'd-') e.currentTarget.form?.requestSubmit(); }}>
            <option value="">{f.any}</option>
            {f.groups.map((g, gi) =>
              g.label ? (
                <optgroup key={gi} label={g.label}>{g.options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</optgroup>
              ) : (
                g.options.map(([k, n]) => <option key={k} value={k}>{n}</option>)
              ),
            )}
          </select>
        </div>
      ))}
    </>
  );
}

/**
 * Trip filters. Wide screens: one quiet bar that applies as soon as a choice changes.
 * Phones: a "Filters" button that opens a bottom sheet under the thumb.
 */
export function TripFilters({ fields, active, children }: { fields: FilterField[]; active: number; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <div className="mt-10">
      <form method="get" className="hidden items-end gap-3 md:grid md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-[repeat(7,minmax(0,1fr))_auto]">
        <Fields fields={fields} prefix="d-" />
        <div className="flex gap-2">
          <noscript><button className="press min-h-12 rounded-full bg-forest-900 px-6 font-medium text-ivory-50">Show trips</button></noscript>
          {active > 0 && <Link href="/experiences" className="press inline-flex min-h-12 items-center rounded-full px-5 font-medium text-forest-900 hover:bg-forest-900/[0.06]">Clear all</Link>}
        </div>
      </form>

      <div className="flex items-center gap-2 md:hidden">
        <button ref={btn} type="button" onPointerEnter={() => setMounted(true)} onClick={() => { setMounted(true); setOpen(true); }} className="press inline-flex min-h-12 items-center gap-2 rounded-full border border-forest-900/15 px-5 font-medium text-forest-900" aria-haspopup="dialog">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4"><path d="M3 6h14M6 10h8M8.5 14h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          Filters{active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest-900 px-1.5 text-[0.75rem] text-ivory-50">{active}</span>}
        </button>
        {active > 0 && <Link href="/experiences" className="press inline-flex min-h-12 items-center rounded-full px-4 font-medium text-forest-900">Clear</Link>}
        {children}
      </div>

      {mounted && (
        <Sheet open={open} onClose={() => { setOpen(false); btn.current?.focus(); }} label="Filter trips">
          <form method="get" className="grid gap-4 px-5 pb-6 pt-2">
            <p className="display text-[2rem] leading-none text-forest-900">Filter trips</p>
            <Fields fields={fields} prefix="m-" />
            <div className="mt-2 grid grid-cols-[auto_1fr] gap-2">
              <Link href="/experiences" className="press inline-flex min-h-12 items-center rounded-full px-5 font-medium text-forest-900">Clear</Link>
              <button className="press min-h-12 rounded-full bg-forest-900 px-6 font-medium text-ivory-50" data-autofocus>Show trips</button>
            </div>
          </form>
        </Sheet>
      )}
    </div>
  );
}
