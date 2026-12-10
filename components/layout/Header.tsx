'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Thumb, type ThumbData } from '@/components/ui/Thumb';
import { categories, markets, primaryNav } from '@/lib/data';
import { useSaved } from '@/lib/saved';
import { TalkButton } from './TalkButton';
import { openTalk } from '@/lib/talk';

const Sheet = dynamic(() => import('@/components/ui/Sheet').then((m) => m.Sheet), { ssr: false });

const Icon = {
  search: <path d="m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z" />,
  user: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8c.9-3.4 4-5.5 7.5-5.5s6.6 2.1 7.5 5.5" />,
  menu: <path d="M4 8h16M4 16h16" />,
};
const Svg = ({ k }: { k: keyof typeof Icon }) => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{Icon[k]}</svg>
);

export function Header({ thumbs }: { thumbs: Record<string, ThumbData> }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState<null | 'destinations' | 'experiences'>(null);
  const [menu, setMenu] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false); // load the sheet code only when first needed
  const { list } = useSaved();
  const closeT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 520 && y > lastY.current + 4 && !mega);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mega]);

  useEffect(() => { setMega(null); setMenu(false); }, [path]);
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMega(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mega]);

  const open = (k: 'destinations' | 'experiences') => { clearTimeout(closeT.current); setMega(k); };
  const scheduleClose = () => { closeT.current = setTimeout(() => setMega(null), 160); };
  const closeMenu = useCallback(() => setMenu(false), []);

  return (
    <>
      <a href="#main" className="fixed left-4 top-3 z-[90] -translate-y-24 rounded-[10px] bg-forest-900 px-4 py-3 text-ivory-50 focus:translate-y-0">Skip to content</a>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-forest-900 transition-[transform,background-color,box-shadow] duration-[var(--duration-base)] ease-[var(--ease-out-premium)] ${hidden ? '-translate-y-full' : ''} ${scrolled || mega ? 'bg-paper/85 shadow-[0_1px_0_rgba(23,45,41,0.07)] backdrop-blur-xl' : ''}`}
        onMouseLeave={scheduleClose}
      >
        <div className="wrap flex h-[var(--header-h)] items-center gap-4">
          <Link href="/" className="press -ml-1 rounded-[10px] p-1" aria-label="East Africa Discover — home">
            <Logo className="[&_span]:!text-[1.15rem] sm:[&_span]:!text-[1.3rem] [&_svg]:h-7 [&_svg]:w-7 sm:[&_svg]:h-8 sm:[&_svg]:w-8" />
          </Link>

          <nav aria-label="Primary" className="ml-6 hidden xl:block">
            <ul className="flex items-center gap-0.5">
              {primaryNav.map((item) => (
                <li key={item.href} onMouseEnter={() => (item.mega ? open(item.mega) : scheduleClose())}>
                  {item.mega ? (
                    <button
                      type="button"
                      aria-expanded={mega === item.mega}
                      aria-controls={`mega-${item.mega}`}
                      onClick={() => setMega(mega === item.mega ? null : item.mega)}
                      className={`press flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-[0.875rem] font-medium transition-colors hover:bg-forest-900/[0.06] ${mega === item.mega ? 'bg-forest-900/[0.06]' : ''}`}
                    >
                      {item.label}
                      <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform duration-[var(--duration-fast)] ${mega === item.mega ? 'rotate-180' : ''}`} aria-hidden><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
                    </button>
                  ) : (
                    <Link href={item.href} className="press flex min-h-10 items-center whitespace-nowrap rounded-[10px] px-3 text-[0.875rem] font-medium transition-colors hover:bg-forest-900/[0.06]" aria-current={path.startsWith(item.href) ? 'page' : undefined}>
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Link href="/search" className="press grid h-11 w-11 place-items-center rounded-full hover:bg-forest-900/[0.06]" aria-label="Search"><Svg k="search" /></Link>
            <Link href="/saved" className="press relative hidden h-11 w-11 sm:grid place-items-center rounded-full hover:bg-forest-900/[0.06]" aria-label={`Saved${list.length ? ` (${list.length})` : ''}`}>
              <Svg k="heart" />
              {list.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ochre-500 px-1 text-[0.625rem] font-semibold text-forest-950">{list.length}</span>}
            </Link>
            <Link href="/account" className="press hidden h-11 w-11 sm:grid place-items-center rounded-full hover:bg-forest-900/[0.06]" aria-label="Your account"><Svg k="user" /></Link>
            <TalkButton className="press ml-2 hidden min-h-11 flex-col items-start justify-center rounded-[var(--radius-btn)] bg-sand-200 px-4 leading-none transition-colors hover:bg-sand-300 lg:flex">
              <span className="text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-stone-600">Local help</span>
              <span className="mt-1 text-[0.875rem] font-medium">Talk to us</span>
            </TalkButton>
            <Link href="/plan" className="press hidden min-h-11 flex-col items-start justify-center rounded-[var(--radius-btn)] bg-ochre-500 px-4 leading-none text-forest-950 transition-colors hover:bg-ochre-400 sm:flex">
              <span className="text-[0.5625rem] font-semibold uppercase tracking-[0.14em] text-forest-950">Start here</span>
              <span className="mt-1 text-[0.875rem] font-medium">Plan a journey</span>
            </Link>
            <button type="button" className="press grid h-11 w-11 place-items-center rounded-full hover:bg-forest-900/[0.06] xl:hidden" aria-label="Open menu" aria-haspopup="dialog" onPointerEnter={() => setMenuMounted(true)} onClick={() => { setMenuMounted(true); setMenu(true); }}><Svg k="menu" /></button>
          </div>
        </div>

        {/* Mega-menus */}
        {mega && (
          <div id={`mega-${mega}`} className="wrap hidden xl:block" onMouseEnter={() => clearTimeout(closeT.current)}>
            <div className="mb-3 grid rounded-[var(--radius-panel)] bg-sand-100 px-8 shadow-[0_30px_80px_-30px_rgba(15,30,27,0.35)] animate-[rise_var(--duration-base)_var(--ease-out-premium)_both] grid-cols-12 gap-8 py-10">
              {mega === 'destinations' ? (
                <>
                  <div className="col-span-3">
                    <p className="eyebrow text-ochre-700">Destinations</p>
                    <p className="display mt-4 text-[2rem] leading-tight">Four countries, <em>one coast of islands</em>.</p>
                    <Link href="/destinations" className="link-underline mt-6 inline-block text-[0.9375rem] font-medium">Explore East Africa →</Link>
                  </div>
                  <ul className="col-span-9 grid grid-cols-5 gap-5">
                    {markets.map((mk) => (
                      <li key={mk.slug}>
                        <Link href={mk.href} className="group block">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] bg-sand-200">
                            <Thumb data={thumbs[mk.slug]!} sizes="220px" className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.04]" />
                          </div>
                          <p className="display mt-3 text-[1.5rem] leading-none">{mk.name}</p>
                          {mk.parent && <p className="mt-1 text-[0.8125rem] text-stone-600">Tanzania</p>}
                        </Link>
                        <ul className="mt-3 space-y-1.5 text-[0.875rem] text-stone-600">
                          {mk.topDestinations.slice(0, 3).map((d) => (
                            <li key={d.slug}><Link className="link-underline hover:text-forest-900" href={`${mk.slug === 'zanzibar' ? '/destinations/zanzibar' : mk.href}/${d.slug}`}>{d.name}</Link></li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <div className="col-span-3">
                    <p className="eyebrow text-ochre-700">Experiences</p>
                    <p className="display mt-4 text-[2rem] leading-tight">Start with <em>what moves you</em>.</p>
                    <Link href="/experiences" className="link-underline mt-6 inline-block text-[0.9375rem] font-medium">All experiences →</Link>
                  </div>
                  <ul className="col-span-9 grid grid-cols-3 gap-x-8 gap-y-3">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/experiences/${c.slug}`} className="group flex items-center gap-4 rounded-[16px] p-2 transition-colors hover:bg-sand-200/60">
                          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] bg-sand-200"><Thumb data={thumbs[c.slug]!} sizes="64px" /></span>
                          <span>
                            <span className="display block text-[1.5rem] leading-none">{c.name}</span>
                            <span className="mt-1 block text-[0.8125rem] text-stone-600">{c.line}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {menuMounted && <Sheet open={menu} onClose={closeMenu} label="Menu" full tone="dark">
        <nav aria-label="Mobile" className="on-dark px-6 pb-10 pt-2">
          <div className="flex items-center justify-between">
            <Logo className="text-ivory-50" />
            <button type="button" onClick={closeMenu} className="press grid h-11 w-11 place-items-center rounded-full border border-ivory-50/20" aria-label="Close menu" data-autofocus>
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
          <ul className="mt-8 space-y-1">
            {[{ label: 'Explore East Africa', href: '/destinations' }, ...primaryNav.slice(1), { label: 'Seasons', href: '/seasons' }, { label: 'Celebrations', href: '/celebrations' }].map((i) => (
              <li key={i.href}><Link href={i.href} className="display press block py-2 text-[2.25rem] leading-tight" onClick={closeMenu}>{i.label}</Link></li>
            ))}
          </ul>
          <p className="eyebrow mt-10 text-ochre-500">Where to</p>
          <ul className="snap-row -mx-6 mt-4 auto-cols-[42%] gap-3 px-6 scroll-px-6">
            {markets.map((mk) => (
              <li key={mk.slug}>
                <Link href={mk.href} onClick={closeMenu} className="block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[16px] bg-forest-800"><Thumb data={thumbs[mk.slug]!} sizes="45vw" /></div>
                  <span className="display mt-2 block text-[1.5rem] leading-none">{mk.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-3">
            <Link href="/plan" onClick={closeMenu} className="press flex min-h-12 items-center justify-center rounded-[10px] bg-ochre-500 font-medium text-forest-950">Plan Your Journey</Link>
            <button type="button" onClick={() => { closeMenu(); setTimeout(() => openTalk(), 320); }} className="press flex min-h-12 items-center justify-center rounded-[10px] bg-ivory-50/10">Talk to us</button>
          </div>
        </nav>
      </Sheet>}
    </>
  );
}
