'use client';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { ThumbData } from '@/components/ui/Thumb';
import { announce } from '@/components/ui/Announcer';

export type HeroSlide = {
  key: string;
  chip: string;
  word: string;
  eyebrow: string;
  line: string;
  href: string;
  cta: string;
  image: ReactNode;
  thumb: ThumbData;
};

const DURATION = 7000;
const ease = 'cubic-bezier(0.65, 0, 0.35, 1)';

/**
 * Page 1 of the homepage. A headline that changes with the place you pick, and a photo
 * that opens from the point you clicked. Auto-advances (with a visible pause control),
 * stops for good once someone chooses for themselves, and never moves with reduced motion.
 */
export function HeroSwitcher({ slides, frozen }: { slides: HeroSlide[]; frozen?: boolean }) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]));
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced.current && !frozen) setAuto(true);
  }, [frozen]);

  const ensure = useCallback((i: number) => setMounted((s) => (s.has(i) ? s : new Set(s).add(i))), []);

  // Warm the next photograph while the current one is on show.
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => ensure((active + 1) % n), 2200);
    return () => clearTimeout(t);
  }, [active, auto, n, ensure]);

  const activeRef = useRef(0);
  const go = useCallback((i: number, from?: { x: number; y: number }) => {
    const cur = activeRef.current;
    if (i === cur) return;
    ensure(i);
    origin.current = from ?? null;
    activeRef.current = i;
    setPrev(cur);
    setActive(i);
  }, [ensure]);

  // The reveal: a circle that grows from where you clicked (or from the chip, when it advances by itself).
  useLayoutEffect(() => {
    if (prev === null) return;
    const el = layers.current[active];
    const f = frame.current;
    if (!el || !f || reduced.current) { setPrev(null); return; }
    const r = f.getBoundingClientRect();
    const o = origin.current;
    const x = o ? o.x - r.left : r.width / 2;
    const y = o ? o.y - r.top : r.height / 2;
    const rad = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    let a: Animation | undefined;
    let cancelled = false;
    el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    let started = false;
    const run = () => {
      if (cancelled || started) return;
      started = true;
      el.style.clipPath = '';
      a = el.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${rad}px at ${x}px ${y}px)` }], { duration: 1150, easing: ease });
      (el.firstElementChild as HTMLElement | null)?.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 1700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      a.onfinish = () => setPrev(null);
    };
    // Give a photo that is still arriving a moment (never more than 700ms) so the reveal shows the picture, not its placeholder.
    const im = el.querySelector('img');
    if (!im || im.complete) run();
    else {
      const t = setTimeout(run, 700);
      im.addEventListener('load', () => { clearTimeout(t); run(); }, { once: true });
    }
    return () => { cancelled = true; el.style.clipPath = ''; a?.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const choose = (i: number, e?: React.MouseEvent | React.KeyboardEvent) => {
    setAuto(false); // someone chose: stop advancing for good
    const rect = chips.current[i]?.getBoundingClientRect();
    const pt = e && 'clientX' in e && e.clientX ? { x: e.clientX, y: e.clientY } : rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined;
    go(i, pt);
    const s = slides[i]!;
    announce(`${s.word}. ${s.line}`);
  };

  const advance = () => {
    const next = (active + 1) % n;
    const rect = chips.current[next]?.getBoundingClientRect();
    go(next, rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
  };

  const s = slides[active]!;
  const running = auto && !paused && !hover;

  return (
    <section
      id="discover"
      aria-labelledby="hero-title"
      ref={frame}
      style={{ ['--bar' as string]: 'clamp(3.75rem, 8svh, 4.75rem)' }}
      className={`home-page letterbox on-dark relative flex h-[100svh] min-h-[38rem] flex-col overflow-hidden bg-forest-950 text-ivory-50 ${running ? '' : 'paused'}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      {slides.map((sl, i) =>
        mounted.has(i) ? (
          <div
            key={sl.key}
            ref={(el) => { layers.current[i] = el; }}
            aria-hidden={i !== active}
            className={`absolute inset-0 overflow-hidden ${i === active ? 'z-20' : i === prev ? 'z-10' : 'pointer-events-none z-0 opacity-0'}`}
          >
            <div className={`absolute inset-0 ${i === 0 ? 'animate-hero-drift' : ''}`}>{sl.image}</div>
          </div>
        ) : null,
      )}
      {/* Dark on the left where the words sit, opening to the bright photograph on the right */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(90deg,rgba(32,27,22,0.94)_0%,rgba(32,27,22,0.7)_50%,rgba(32,27,22,0.15)_100%),linear-gradient(to_top,rgba(32,27,22,0.45)_0%,rgba(32,27,22,0)_22%)]" />

      <div className="hero-copy wrap relative z-40 flex w-full flex-1 flex-col items-start justify-end pb-[calc(var(--bar)+2.75rem)] pt-[calc(var(--bar)+5rem)] text-left md:pb-[calc(var(--bar)+4rem)]">
        <p key={`e-${s.key}`} className="caps animate-rise text-[0.625rem] tracking-[0.36em] text-ivory-50/85 md:text-[0.75rem] md:tracking-[0.42em]" suppressHydrationWarning>{active === 0 ? 'Kenya · Tanzania · Zanzibar · Uganda · Rwanda' : s.eyebrow}</p>
        {active === 0 ? (
          <h1 id="hero-title" className="display title-cine mt-4 max-w-[18ch] text-[clamp(2.125rem,1rem+3.6vw,5rem)] leading-[0.94]">
            <span key="h0" className="mask-word block"><span style={{ ['--w' as string]: 0 }}>East Africa, <em className="text-ochre-200 !text-[1em]">booked</em></span></span>
            <span key="h1" className="mask-word block"><span style={{ ['--w' as string]: 1 }}>with confidence</span></span>
          </h1>
        ) : (
          <h1 id="hero-title" className="display title-cine mt-4 text-[clamp(2.9rem,0.4rem+8.4vw,9.5rem)] leading-[0.86]">
            <span className="sr-only">Discover </span>
            {s.word.split(' ').map((w, wi) => (
              <span key={`${s.key}-${wi}`} className="mask-word block"><span style={{ ['--w' as string]: wi }}>{w}</span></span>
            ))}
          </h1>
        )}
        <p key={s.key} className="mt-5 max-w-[44ch] animate-rise text-[1rem] leading-[1.6] text-ivory-50 [text-shadow:0_1px_14px_rgba(0,0,0,0.55)] md:text-[1.125rem]">{s.line}</p>
        <div className="mt-7 flex flex-wrap items-center justify-start gap-x-7 gap-y-4 md:mt-9">
          <Link href="/plan" className="caps press inline-flex min-h-12 items-center rounded-full bg-ivory-50 px-7 text-[0.75rem] font-bold text-forest-950 transition-colors duration-[var(--duration-base)] hover:bg-ochre-200">Begin your journey</Link>
          <Link href={s.href} className="caps group/btn inline-flex min-h-12 items-center gap-2 text-[0.75rem] text-ivory-50">
            <span className="link-underline pb-1">{s.cta}</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        </div>
      </div>

      {active === 0 && <p className="caps pointer-events-none absolute bottom-[calc(var(--bar)+0.9rem)] right-[var(--gutter)] z-40 text-[0.5625rem] tracking-[0.24em] text-ivory-50/75 md:text-[0.625rem]">Zanzibar, Tanzania</p>}

      {/* Destinations: set in the lower letterbox bar, like the credits of a film */}
      <div className="absolute inset-x-0 bottom-0 z-40 h-[var(--bar)]">
        <div className="wrap flex h-full items-stretch">
          <div role="group" aria-label="Choose a destination" className="snap-row -ml-[var(--gutter)] flex-1 auto-cols-max pl-[var(--gutter)] scroll-pl-[var(--gutter)] md:ml-0 md:grid md:auto-cols-fr md:overflow-visible md:pl-0">
            {slides.map((sl, i) => {
              const on = i === active;
              return (
                <button
                  key={sl.key}
                  ref={(el) => { chips.current[i] = el; }}
                  type="button"
                  aria-pressed={on}
                  onClick={(e) => choose(i, e)}
                  onPointerEnter={() => ensure(i)}
                  onFocus={() => ensure(i)}
                  className={`caps group relative flex h-full min-h-11 items-center gap-2.5 pr-6 text-left text-[0.625rem] transition-colors duration-[var(--duration-base)] md:pr-3 md:text-[0.6875rem] ${on ? 'text-ivory-50' : 'text-ivory-50/60 hover:text-ivory-50'}`}
                >
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden bg-ivory-50/15 md:right-3">
                    <span className={`absolute inset-0 bg-ochre-200 transition-opacity duration-[var(--duration-base)] ${on && !auto ? 'opacity-100' : 'opacity-0'}`} />
                    {on && auto && <span key={`p-${active}`} className="chip-progress absolute inset-0 bg-ochre-200" style={{ ['--dur' as string]: `${DURATION}ms` }} onAnimationEnd={advance} />}
                  </span>
                  <span className="tabular-nums opacity-60">{String(i + 1).padStart(2, '0')}</span>
                  <span className="whitespace-nowrap">{i === 0 ? 'East Africa' : sl.chip}</span>
                </button>
              );
            })}
          </div>
          {auto && (
            <button type="button" onClick={() => setPaused((p) => !p)} className="press -mr-2 grid h-full min-h-11 w-11 shrink-0 place-items-center text-ivory-50/80 hover:text-ivory-50" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="currentColor">{paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}</svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

