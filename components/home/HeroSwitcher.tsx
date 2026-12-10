'use client';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Thumb, type ThumbData } from '@/components/ui/Thumb';
import { announce } from '@/components/ui/Announcer';
import { eatClock } from '@/lib/eat';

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
export function HeroSwitcher({ slides, initialTime, frozen }: { slides: HeroSlide[]; initialTime: string; frozen?: boolean }) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]));
  const [auto, setAuto] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [time, setTime] = useState(initialTime);
  const frame = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced.current && !frozen) setAuto(true);
    if (frozen) return;
    const t = setInterval(() => setTime(eatClock().time), 30_000);
    return () => clearInterval(t);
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

  // Pebble-style scroll choreography: the headline stays pinned, the frame rises beneath it and widens
  // from an inset, round-topped card to full bleed; the headline turns white where the photo passes behind it.
  const head = useRef<HTMLDivElement>(null);
  const darkCopy = useRef<HTMLDivElement>(null);
  const whiteCopy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = frame.current, hd = head.current, d = darkCopy.current, w = whiteCopy.current;
    if (!f || !hd || !d || !w) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const vw = document.documentElement.clientWidth;
      const inset0 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-inset')) || 12;
      const side0 = Math.max((vw - 1440) / 2, 0) + inset0;
      const fr = f.getBoundingClientRect();
      const frameTop = fr.top + y; // where the frame sits in the document
      const p = clamp(y / Math.max(1, frameTop));
      const side = side0 * (1 - p);
      const rad = 24 * (1 - p);
      f.style.clipPath = `inset(0 ${side.toFixed(2)}px round ${rad.toFixed(2)}px ${rad.toFixed(2)}px 0 0)`;
      const dr = d.getBoundingClientRect();
      const t = clamp((fr.top - dr.top) / Math.max(1, dr.height)) * 100;
      w.style.clipPath = `inset(${t.toFixed(2)}% 0 0)`;
      d.style.clipPath = `inset(0 0 ${(100 - t).toFixed(2)}% 0)`;
      const o = 1 - clamp((y - frameTop) / (window.innerHeight * 0.4));
      hd.style.opacity = o.toFixed(3);
      hd.style.visibility = o < 0.01 ? 'hidden' : '';
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const s = slides[active]!;
  const running = auto && !paused && !hover;
  // Rendered twice (dark and white copies); a plain function, not a component, so the word animation only replays on change.
  const title = (copy: 'dark' | 'white') => {
    const H = copy === 'dark' ? 'h1' : 'p';
    return (
      <>
        <p className="text-[0.9375rem] font-medium opacity-80 md:text-[1.0625rem]">Kenya, Tanzania, Zanzibar, Uganda &amp; Rwanda</p>
        <H id={copy === 'dark' ? 'hero-title' : undefined} className="display mt-2 text-[clamp(3.25rem,7.4vw,9rem)] leading-[0.92]">
          Discover{' '}
          <span className="mask-word whitespace-nowrap" key={s.key}>
            <span style={{ ['--w' as string]: 0 }}><em>{s.word}</em></span>
          </span>
        </H>
      </>
    );
  };

  return (
    <section id="discover" aria-labelledby="hero-title" className="relative pt-[calc(var(--header-h)+16px)]">
      {/* Pinned headline: a dark copy and a white copy, cross-clipped at the photo's edge */}
      <div ref={head} className="wrap pointer-events-none relative z-50 grid text-center motion-safe:sticky motion-safe:top-[calc(var(--header-hc)+16px)]">
        <div ref={darkCopy} className="col-start-1 row-start-1 text-forest-900 [&_em]:text-ochre-700">{title('dark')}</div>
        <div ref={whiteCopy} aria-hidden className="col-start-1 row-start-1 hidden text-ivory-50 motion-safe:block [&_em]:text-ochre-200" style={{ clipPath: 'inset(100% 0 0)' }}>{title('white')}</div>

        {/* Destination chips */}
        <div role="group" aria-label="Choose a destination" className="snap-row pointer-events-auto -mx-[var(--gutter)] mt-[clamp(1rem,2.6svh,1.75rem)] auto-cols-max gap-2 px-[var(--gutter)] pb-[clamp(1rem,3svh,2rem)] scroll-px-[var(--gutter)] md:flex md:flex-wrap md:justify-center md:overflow-visible">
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
                className={`press relative flex h-11 items-center gap-2 overflow-hidden rounded-full pl-1.5 pr-4 text-[0.875rem] font-medium shadow-[0_6px_20px_-10px_rgba(15,30,27,0.6)] backdrop-blur-md transition-[background-color,color] duration-[var(--duration-base)] ${on ? 'bg-ivory-50 text-forest-900' : 'bg-forest-900/85 text-ivory-50 hover:bg-forest-900'} ${running ? '' : 'paused'}`}
              >
                <span className="relative h-8 w-8 overflow-hidden rounded-full bg-forest-800"><Thumb data={sl.thumb} sizes="32px" /></span>
                {i === 0 ? <span>Now <span className="opacity-70" suppressHydrationWarning>· {time}</span></span> : sl.chip}
                {on && auto && (
                  <span aria-hidden className="absolute inset-x-4 bottom-1 h-[2px] overflow-hidden rounded-full bg-forest-900/15">
                    <span key={`p-${active}`} className="chip-progress block h-full bg-ochre-600" style={{ ['--dur' as string]: `${DURATION}ms` }} onAnimationEnd={advance} />
                  </span>
                )}
              </button>
            );
          })}
          {auto && (
            <button type="button" onClick={() => setPaused((p) => !p)} className="press grid h-11 w-11 place-items-center rounded-full bg-forest-900/85 text-ivory-50 backdrop-blur-md" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="currentColor">{paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}</svg>
            </button>
          )}
        </div>
      </div>

      {/* The frame: full viewport height, inset and round-topped at rest, full bleed once it reaches the top */}
      <div
        ref={frame}
        className="hero-frame on-dark relative h-[100svh] min-h-[32rem] bg-forest-900 text-ivory-50"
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
              <div className={`absolute inset-0 ${i === 0 ? 'animate-hero-settle' : ''}`}>{sl.image}</div>
            </div>
          ) : null,
        )}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(to_bottom,rgba(15,30,27,0.5),transparent_30%,transparent_62%,rgba(15,30,27,0.45))]" />

        {/* Story card rides the bottom of the screen until the frame settles */}
        <div className="pointer-events-none absolute inset-0 z-40 flex flex-col justify-end">
          <div className="pointer-events-auto sticky bottom-0 px-[calc(var(--hdr-inset)+0.75rem)] pb-4 md:pb-6">
            <div key={s.key} className="max-w-[27rem] animate-rise rounded-[18px] bg-ivory-50 p-4 text-forest-900 shadow-[0_24px_60px_-24px_rgba(15,30,27,0.6)] sm:p-5 md:p-6">
              <p className="text-[0.8125rem] font-medium text-stone-600" suppressHydrationWarning>{i0(active, s.eyebrow, time)}</p>
              <p className="mt-1.5 text-[1rem] font-medium leading-snug tracking-[-0.01em] sm:mt-2 md:text-[1.1875rem]">{s.line}</p>
              <div className="mt-3 flex gap-2 sm:mt-4">
                <Link href={s.href} className="press group/btn inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-[var(--radius-btn)] bg-forest-900 px-3.5 text-[0.875rem] font-medium text-ivory-50 transition-colors hover:bg-forest-800 sm:px-4">
                  {s.cta}
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
                <Link href="/plan" className="press inline-flex min-h-11 items-center whitespace-nowrap rounded-[var(--radius-btn)] bg-sand-200 px-3.5 text-[0.875rem] font-medium text-forest-900 transition-colors hover:bg-sand-300 sm:px-4">Plan a journey</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const i0 = (active: number, eyebrow: string, time: string) => (active === 0 ? `Live · ${time} in Nairobi` : eyebrow);
