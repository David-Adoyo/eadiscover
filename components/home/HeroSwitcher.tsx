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
      className={`home-page on-dark relative flex h-[100svh] min-h-[38rem] flex-col overflow-hidden bg-forest-950 text-ivory-50 ${running ? '' : 'paused'}`}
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
            className={`absolute inset-0 overflow-hidden ${i === active ? 'z-20' : i === prev ? 'z-10' : 'invisible z-0'}`}
          >
            <div className={`absolute inset-0 ${i === 0 ? 'animate-hero-drift' : ''}`}>{sl.image}</div>
          </div>
        ) : null,
      )}
      {/* Light falls off towards the type: darker at the foot and under the header, clear in the middle */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(to_bottom,rgba(10,22,19,0.55)_0%,rgba(10,22,19,0)_22%,rgba(10,22,19,0)_42%,rgba(10,22,19,0.5)_70%,rgba(10,22,19,0.86)_100%)]" />

      <div className="hero-copy relative z-40 mt-auto">
        <div className="wrap pb-[clamp(1.5rem,4svh,3rem)]">
          <p className="text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-ivory-50/80" suppressHydrationWarning>{i0(active, s.eyebrow)}</p>
          <h1 id="hero-title" className="display mt-3 text-[clamp(3.75rem,0.9rem+10.5vw,13rem)] leading-[0.86] tracking-[-0.03em]">
            <span className="block">Discover</span>
            <span className="mask-word whitespace-nowrap" key={s.key}>
              <span style={{ ['--w' as string]: 0 }}><em className="text-ochre-200">{s.word}</em></span>
            </span>
          </h1>
          <div className="mt-5 flex flex-col gap-6 md:mt-7 md:flex-row md:items-end md:justify-between">
            <p key={s.key} className="max-w-[34ch] animate-rise text-[1.0625rem] leading-snug text-ivory-50/90 md:text-[1.25rem]">{s.line}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/plan" className="press inline-flex min-h-12 items-center rounded-full bg-ochre-300 px-6 text-[0.9375rem] font-semibold text-forest-950 transition-colors duration-[var(--duration-base)] hover:bg-ochre-200">Plan a journey</Link>
              <Link href={s.href} className="group/btn inline-flex min-h-12 items-center gap-2 text-[0.9375rem] font-medium text-ivory-50">
                <span className="link-underline">{s.cta}</span>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Destinations: a quiet row along the foot of the photograph */}
        <div className="border-t border-ivory-50/15">
          <div className="wrap flex items-stretch">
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
                    className={`group relative flex min-h-16 items-center gap-3 pr-6 text-left text-[0.875rem] font-medium transition-colors duration-[var(--duration-base)] md:pr-3 ${on ? 'text-ivory-50' : 'text-ivory-50/60 hover:text-ivory-50'}`}
                  >
                    <span aria-hidden className="absolute inset-x-0 top-[-1px] h-px overflow-hidden md:right-3">
                      <span className={`absolute inset-0 bg-ivory-50 transition-opacity duration-[var(--duration-base)] ${on && !auto ? 'opacity-100' : 'opacity-0'}`} />
                      {on && auto && <span key={`p-${active}`} className="chip-progress absolute inset-0 bg-ivory-50" style={{ ['--dur' as string]: `${DURATION}ms` }} onAnimationEnd={advance} />}
                    </span>
                    <span className="text-[0.75rem] tabular-nums opacity-70">{String(i + 1).padStart(2, '0')}</span>
                    <span className="whitespace-nowrap">{i === 0 ? 'East Africa' : sl.chip}</span>
                  </button>
                );
              })}
            </div>
            {auto && (
              <button type="button" onClick={() => setPaused((p) => !p)} className="press -mr-2 grid min-h-16 w-11 shrink-0 place-items-center text-ivory-50/80 hover:text-ivory-50" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="currentColor">{paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}</svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const i0 = (active: number, eyebrow: string) => (active === 0 ? 'Zanzibar, Tanzania' : eyebrow);
