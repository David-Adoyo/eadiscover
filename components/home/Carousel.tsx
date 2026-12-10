'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Native scroll-snap carousel with peek, buttons and a position indicator. Never auto-advances. */
export function Carousel({ label, children, count }: { label: string; children: ReactNode; count: number }) {
  const ref = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ start: true, end: false, idx: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const first = el.children[0] as HTMLElement | undefined;
      const w = first ? first.offsetWidth + 16 : 1;
      setPos({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8, idx: Math.round(el.scrollLeft / w) });
    };
    on();
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, []);
  const go = (d: number) => {
    const el = ref.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    el.scrollBy({ left: d * ((first?.offsetWidth ?? 300) + 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const btn = 'press grid h-12 w-12 place-items-center rounded-full border border-forest-900/20 text-forest-900 transition-colors hover:border-forest-900 hover:bg-forest-900 hover:text-ivory-50 disabled:pointer-events-none disabled:opacity-30';
  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={ref} className="snap-row wrap auto-cols-[82%] gap-4 scroll-px-[var(--gutter)] pb-2 sm:auto-cols-[46%] lg:auto-cols-[31%] xl:auto-cols-[24%]">
        {children}
      </ul>
      <div className="wrap mt-8 flex items-center justify-between gap-6">
        <div className="flex h-0.5 flex-1 max-w-xs overflow-hidden rounded-full bg-forest-900/10" aria-hidden>
          <span className="h-full bg-forest-900 transition-all duration-[var(--duration-base)] ease-[var(--ease-out-premium)]" style={{ width: `${100 / count}%`, transform: `translateX(${pos.idx * 100}%)` }} />
        </div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => go(-1)} disabled={pos.start} aria-label="Previous"><svg viewBox="0 0 20 20" className="h-4 w-4 rotate-180" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          <button type="button" className={btn} onClick={() => go(1)} disabled={pos.end} aria-label="Next"><svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
      </div>
    </div>
  );
}
