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
    el.scrollTo({ left: k.offsetLeft - parseFloat(getComputedStyle(el).scrollPaddingLeft || '0'), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="mt-8 md:mt-12">
      <div className="wrap">
        <div role="group" aria-label="Journeys" className="snap-row -mx-[var(--gutter)] auto-cols-max gap-6 border-b border-forest-900/10 px-[var(--gutter)] md:flex md:gap-8">
          {items.map((it, i) => (
            <button key={it.key} type="button" aria-pressed={i === active} onClick={() => to(i)} className={`caps relative min-h-12 whitespace-nowrap text-[0.6875rem] tracking-[0.14em] transition-colors duration-[var(--duration-base)] ${i === active ? 'text-forest-900' : 'text-stone-600 hover:text-forest-900'}`}>
              <span className="mr-2 text-[0.75rem] tabular-nums">{String(i + 1).padStart(2, '0')}</span>{it.tab}
              <span aria-hidden className={`absolute inset-x-0 -bottom-px h-[2px] origin-left bg-forest-900 transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] ${i === active ? 'scale-x-100' : 'scale-x-0'}`} />
            </button>
          ))}
        </div>
      </div>

      <ul ref={track} aria-label="Journey stories" className="snap-row mt-6 auto-cols-[calc(100vw-2*var(--gutter))] gap-4 px-[var(--gutter)] scroll-px-[var(--gutter)] [scroll-snap-type:x_mandatory] md:mt-8 md:auto-cols-[min(calc(100vw-2*var(--gutter)),1504px)] md:gap-8">
        {items.map((it, i) => (
          <li key={it.key} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}: ${it.tab}`} className={i === active ? '' : 'cursor-pointer'} onClick={() => i !== active && to(i)}>
            <article className="grid gap-5 md:h-[clamp(21rem,calc(100svh-33rem),38rem)] md:grid-cols-12 md:gap-8">
              <div className="flex flex-col md:col-span-4 md:py-2">
                <p aria-hidden className="display title-cine hidden text-[clamp(3rem,1.6rem+3vw,5.5rem)] leading-[0.8] text-ochre-600 md:block">{String(i + 1).padStart(2, '0')}</p>
                <p className="text-[0.8125rem] font-medium text-stone-600 md:mt-5">{it.label}</p>
                <h3 className="display mt-2 text-[clamp(2rem,1.4rem+1.8vw,3.25rem)] leading-[0.98] text-forest-900">{it.title}</h3>
                <p className="mt-4 max-w-[42ch] text-[1rem] leading-relaxed text-stone-600">{it.body}</p>
                <div className="mt-6 md:mt-auto md:pt-6">
                  <Link href={it.href} tabIndex={i === active ? 0 : -1} className="caps press group/btn inline-flex min-h-12 items-center gap-2 rounded-full bg-forest-900 px-6 text-[0.6875rem] font-bold text-ivory-50 transition-colors hover:bg-forest-800">
                    {it.cta}<span className="transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><Chevron dir="r" /></span>
                  </Link>
                </div>
              </div>
              <div className="relative order-first aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] md:order-none md:col-span-8 md:aspect-auto md:rounded-[6px]">{it.image}</div>
            </article>
          </li>
        ))}
      </ul>

      <div className="wrap mt-6 flex items-center gap-2">
        <button type="button" onClick={() => to(Math.max(0, active - 1))} disabled={active === 0} className="press grid h-11 w-11 place-items-center rounded-full border border-forest-900/15 text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50 disabled:pointer-events-none disabled:opacity-35" aria-label="Previous journey"><Chevron dir="l" /></button>
        <button type="button" onClick={() => to(Math.min(items.length - 1, active + 1))} disabled={active === items.length - 1} className="press grid h-11 w-11 place-items-center rounded-full border border-forest-900/15 text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-50 disabled:pointer-events-none disabled:opacity-35" aria-label="Next journey"><Chevron dir="r" /></button>
        <p className="ml-3 text-[0.8125rem] font-medium tabular-nums text-stone-600" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</p>
      </div>
    </div>
  );
}
