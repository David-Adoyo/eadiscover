'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { monthNames, picksForMonth } from '@/lib/data';

export function SeasonsTeaser({ initialMonth }: { initialMonth: number }) {
  const [month, setMonth] = useState(initialMonth);
  const picks = picksForMonth(month);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + 12) % 12;
    setMonth(n + 1);
    tabs.current[n]?.focus();
    tabs.current[n]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  return (
    <div>
      <div role="tablist" aria-label="Choose a month" className="snap-row -mx-[var(--gutter)] auto-cols-max gap-1 px-[var(--gutter)] scroll-px-[var(--gutter)] lg:mx-0 lg:grid lg:grid-cols-12 lg:px-0">
        {monthNames.map((m, i) => {
          const sel = month === i + 1;
          return (
            <button
              key={m}
              ref={(el) => { tabs.current[i] = el; }}
              role="tab"
              type="button"
              aria-selected={sel}
              aria-controls="season-panel"
              tabIndex={sel ? 0 : -1}
              onClick={() => setMonth(i + 1)}
              onKeyDown={(e) => onKey(e, i)}
              className={`press relative min-h-12 px-4 text-[0.9375rem] transition-colors duration-[var(--duration-fast)] lg:px-0 ${sel ? 'text-ivory-50' : 'text-ivory-50/60 hover:text-ivory-50'}`}
            >
              <span className="lg:hidden">{m}</span>
              <span className="hidden lg:inline">{m.slice(0, 3)}</span>
              <span aria-hidden className={`absolute inset-x-3 bottom-0 h-0.5 origin-left bg-ochre-500 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] lg:inset-x-2 ${sel ? 'scale-x-100' : 'scale-x-0'}`} />
            </button>
          );
        })}
      </div>
      <div aria-hidden className="h-px bg-ivory-50/15" />
      <div id="season-panel" role="tabpanel" aria-live="polite" aria-label={`Best in ${monthNames[month - 1]}`} className="mt-10">
        <ol key={month} className="grid gap-px overflow-hidden rounded-[4px] bg-ivory-50/12 md:grid-cols-2 lg:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]" style={{ ['--n' as string]: picks.length }}>
          {picks.map((p, i) => (
            <li key={p.title} className="flex flex-col bg-forest-900 p-6 md:p-7" style={{ animation: `rise 520ms ${i * 70}ms var(--ease-out-premium) both` }}>
              <span className="text-[0.75rem] font-semibold tabular-nums tracking-[0.14em] text-ochre-500">0{i + 1}</span>
              <h3 className="display mt-3 text-[1.75rem] leading-[1.1] text-ivory-50">{p.title}</h3>
              <p className="mt-2 text-[0.875rem] text-ivory-50/70">{p.place}</p>
              <p className="mt-4 flex-1 text-[0.9375rem] leading-relaxed text-ivory-50/85">{p.note}</p>
              <a href={p.source.url} rel="noopener" target="_blank" className="mt-5 inline-flex min-h-11 items-center text-[0.75rem] text-ivory-50/60 underline decoration-ivory-50/25 underline-offset-4 hover:text-ivory-50">
                Source: {p.source.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-xl text-[0.875rem] text-ivory-50/65">Seasons vary from year to year with the rains. Treat this as a guide, and ask a local expert before you book.</p>
          <Link href="/seasons" className="group/btn inline-flex min-h-11 items-center gap-2 font-medium text-ivory-50">
            <span className="link-underline">Where to be, when</span>
            <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
