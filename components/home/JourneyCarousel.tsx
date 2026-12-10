'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type JourneyItem = { key: string; tab: string; label: string; title: string; body: string; cta: string; href: string; image: ReactNode };

const Chevron = ({ dir }: { dir: 'l' | 'r' }) => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4"><path d={dir === 'r' ? 'M3 10h13m-5-5 5 5-5 5' : 'M17 10H4m5-5-5 5 5 5'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function JourneyCarousel({ items }: { items: JourneyItem[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const kids = [...el.children] as HTMLElement[];
        const mid = el.scrollLeft + el.clientWidth / 2;
        let best = 0, dist = Infinity;
        kids.forEach((k, i) => { const d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
        setActive(best);
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const to = (i: number) => {
    const el = track.current;
    const k = el?.children[i] as HTMLElement | undefined;
    if (!el || !k) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: k.offsetLeft - (el.clientWidth - k.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="mt-6 md:mt-8">
      <div className="wrap">
        <div role="group" aria-label="Journeys" className="snap-row -mx-[var(--gutter)] auto-cols-max justify-start gap-1.5 px-[var(--gutter)] md:flex md:justify-center">
          {items.map((it, i) => (
            <button key={it.key} type="button" aria-pressed={i === active} onClick={() => to(i)} className={`press min-h-10 whitespace-nowrap rounded-full px-4 text-[0.875rem] font-medium transition-colors duration-[var(--duration-base)] ${i === active ? 'bg-forest-900 text-ivory-50' : 'bg-forest-900/[0.06] text-forest-900 hover:bg-forest-900/10'}`}>{it.tab}</button>
          ))}
        </div>
      </div>

      <ul ref={track} aria-label="Journey stories" className="snap-row mt-5 auto-cols-[min(90vw,72rem)] gap-4 px-[calc((100vw-min(90vw,72rem))/2)] [scroll-snap-type:x_mandatory] md:mt-8 md:gap-6 [&>*]:[scroll-snap-align:center]">
        {items.map((it, i) => (
          <li key={it.key} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}: ${it.tab}`} className={`relative after:pointer-events-none after:absolute after:inset-0 after:rounded-[var(--radius-panel)] after:bg-sand-100 after:transition-opacity after:duration-[600ms] ${i === active ? 'after:opacity-0' : 'cursor-pointer after:opacity-55'}`} onClick={() => i !== active && to(i)}>
            <article className="relative overflow-hidden rounded-[var(--radius-panel)] bg-sand-200 md:h-[clamp(20rem,calc(100svh-29rem),36rem)] md:bg-ivory-50">
              <div className="relative aspect-[4/3] overflow-hidden md:absolute md:inset-y-3 md:left-[calc(min(25rem,42%)+1.5rem)] md:right-3 md:aspect-auto md:rounded-[16px]">{it.image}</div>
              <div className="flex flex-col p-5 md:absolute md:inset-y-3 md:left-3 md:w-[min(25rem,42%)] md:rounded-[16px] md:bg-sand-100 md:p-7 lg:p-8">
                <p className="text-[0.8125rem] font-medium text-stone-600">{it.label}</p>
                <h3 className="mt-3 text-[1.5rem] font-semibold leading-[1.08] tracking-[-0.03em] text-forest-900 md:text-[1.875rem]">{it.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-stone-600">{it.body}</p>
                <div className="mt-6 md:mt-auto md:pt-6">
                  <Link href={it.href} tabIndex={i === active ? 0 : -1} className="press group/btn inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-btn)] bg-forest-900 px-4 text-[0.875rem] font-medium text-ivory-50 transition-colors hover:bg-forest-800">
                    {it.cta}<span className="transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><Chevron dir="r" /></span>
                  </Link>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-5 flex w-[min(90vw,72rem)] items-center gap-2">
        <button type="button" onClick={() => to(Math.max(0, active - 1))} disabled={active === 0} className="press grid h-10 w-10 place-items-center rounded-[10px] bg-ivory-50 text-forest-900 shadow-[0_1px_2px_rgba(15,30,27,0.08)] disabled:opacity-40" aria-label="Previous journey"><Chevron dir="l" /></button>
        <button type="button" onClick={() => to(Math.min(items.length - 1, active + 1))} disabled={active === items.length - 1} className="press grid h-10 w-10 place-items-center rounded-[10px] bg-ivory-50 text-forest-900 shadow-[0_1px_2px_rgba(15,30,27,0.08)] disabled:opacity-40" aria-label="Next journey"><Chevron dir="r" /></button>
        <p className="ml-3 text-[0.8125rem] font-medium tabular-nums text-stone-600" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</p>
      </div>
    </div>
  );
}
