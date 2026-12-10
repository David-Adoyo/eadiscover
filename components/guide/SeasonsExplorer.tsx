'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { MonthKind } from '@/lib/guides/types';

type G = { slug: string; name: string; flagLabel?: string; months: { kind: MonthKind; note: string; flag?: boolean }[] };
type Pick = { title: string; place: string; note: string; months: number[]; source: { label: string; url: string } };
const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const tone: Record<MonthKind, string> = { dry: 'bg-ochre-200', long: 'bg-forest-300', short: 'bg-forest-200' };
const kindLabel: Record<MonthKind, string> = { dry: 'Dry season', long: 'Long rains', short: 'Short rains' };

/** Region-wide month picker: what each country is like in the chosen month, plus sourced highlights. */
export function SeasonsExplorer({ guides, picks }: { guides: G[]; picks: Pick[] }) {
  const [sel, setSel] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { setSel(Number(new Intl.DateTimeFormat('en-GB', { month: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date())) - 1); }, []);
  const move = (i: number) => { const n = (i + 12) % 12; setSel(n); refs.current[n]?.focus(); };
  const dryCount = (i: number) => guides.filter((g) => g.months[i]!.kind === 'dry').length;
  const these = picks.filter((p) => p.months.includes(sel + 1));
  return (
    <div>
      <div role="tablist" aria-label="Month" className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
        {names.map((n, i) => (
          <button
            key={n}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`season-tab-${i}`}
            aria-selected={sel === i}
            aria-controls="season-panel"
            tabIndex={sel === i ? 0 : -1}
            onClick={() => setSel(i)}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') move(i + 1); else if (e.key === 'ArrowLeft') move(i - 1); }}
            className={`press flex h-24 flex-col justify-between rounded-[var(--radius-card)] p-2.5 text-left transition-[transform,background-color] duration-[var(--duration-base)] ${sel === i ? 'bg-forest-900 text-ivory-50' : 'bg-sand-100 text-forest-900 hover:-translate-y-0.5'}`}
          >
            <span className="text-[0.875rem] font-semibold">{n.slice(0, 3)}</span>
            <span aria-hidden className="flex gap-0.5">{guides.map((g) => <span key={g.slug} className={`h-1.5 flex-1 rounded-full ${tone[g.months[i]!.kind]}`} />)}</span>
            <span className="sr-only">{dryCount(i)} of {guides.length} in the dry season</span>
          </button>
        ))}
      </div>

      <div id="season-panel" role="tabpanel" aria-labelledby={`season-tab-${sel}`} className="mt-10">
        <h2 className="display text-display-lg text-forest-900" aria-live="polite">{names[sel]}</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {guides.map((g) => {
            const mo = g.months[sel]!;
            return (
              <li key={g.slug} className="flex flex-col rounded-[var(--radius-panel)] bg-paper p-5 shadow-[0_0_0_1px_rgba(15,30,27,0.08)]">
                <Link href={`/destinations/${g.slug}#when`} className="link-underline text-[1.125rem] font-semibold tracking-[-0.02em] text-forest-900">{g.name}</Link>
                <p className="mt-3 inline-flex items-center gap-2 text-[0.8125rem] font-medium text-forest-900"><span aria-hidden className={`h-3 w-3 rounded-full ${tone[mo.kind]}`} />{kindLabel[mo.kind]}</p>
                {mo.flag && g.flagLabel && <p className="mt-2 w-fit rounded-full bg-ochre-100 px-2.5 py-1 text-[0.75rem] font-semibold text-forest-900">{g.flagLabel}</p>}
                <p className="mt-3 text-[0.9375rem] text-charcoal-900">{mo.note}</p>
              </li>
            );
          })}
        </ul>
        {these.length > 0 && (
          <>
            <h3 className="mt-14 text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">Worth planning around in {names[sel]}</h3>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {these.map((p) => (
                <li key={p.title} className="rounded-[var(--radius-panel)] bg-sand-100 p-6">
                  <p className="text-[0.8125rem] text-stone-600">{p.place}</p>
                  <p className="mt-1 text-[1.125rem] font-semibold tracking-[-0.02em] text-forest-900">{p.title}</p>
                  <p className="mt-2 text-charcoal-900">{p.note}</p>
                  <a href={p.source.url} rel="noopener" target="_blank" className="link-underline mt-3 inline-block text-[0.8125rem] text-stone-600 hover:text-forest-900">Source: {p.source.label}<span className="sr-only"> (opens in a new tab)</span></a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
