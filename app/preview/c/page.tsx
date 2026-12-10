import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';
import { bricolage } from '../fonts';
import { Switcher } from '../Switcher';

/* Direction C — Bright & bold. Warm white, savannah gold, ocean teal, forest green, clay; big rounded shapes. */
const C = { gold: '#f2b544', teal: '#0a6766', forest: '#1f5e3b', clay: '#b24e2b', ink: '#14201c', cream: '#fffaf1' };
const display = 'font-[family-name:var(--font-bricolage)]';

const tiles: { img: ImageId; label: string; bg: string; className: string; pos?: string }[] = [
  { img: 'keDiani', label: 'Diani beach', bg: C.teal, className: 'col-span-2 row-span-1 aspect-[2/1]' },
  { img: 'uganda', label: 'Gorillas, Uganda', bg: C.forest, className: 'row-span-2 aspect-[1/2] sm:aspect-auto', pos: '50% 40%' },
  { img: 'keTsavo', label: 'Tsavo, Kenya', bg: C.clay, className: 'aspect-square' },
  { img: 'rwanda', label: 'Rwanda hills', bg: C.gold, className: 'aspect-square' },
];

const kinds: { title: string; sub: string; img: ImageId; bg: string; fg: string; href: string }[] = [
  { title: 'Safari', sub: 'Big herds and big skies', img: 'safari', bg: C.gold, fg: C.ink, href: '/experiences/safari' },
  { title: 'Gorillas', sub: 'Uganda & Rwanda forests', img: 'rwVolcanoes', bg: C.forest, fg: '#fff', href: '/experiences/wildlife' },
  { title: 'Beach', sub: 'Zanzibar & the Kenyan coast', img: 'beaches', bg: C.teal, fg: '#fff', href: '/experiences/beaches' },
  { title: 'Mountains', sub: 'Kilimanjaro & the Rwenzori', img: 'adventure', bg: C.clay, fg: '#fff', href: '/experiences/mountains' },
  { title: 'Culture', sub: 'Stone Town, Lamu & Kigali', img: 'culture', bg: '#efe4d0', fg: C.ink, href: '/experiences/culture' },
];

const selectCls = 'w-full appearance-none rounded-full bg-[#f4efe5] px-5 py-3.5 text-[1rem] font-medium text-[#14201c] outline-none focus-visible:ring-2 focus-visible:ring-[#0a6766]';

export default function DirectionC() {
  return (
    <div className={`${bricolage.variable} min-h-svh bg-[#fffaf1] font-sans text-[#14201c]`}>
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 md:px-10">
        <Link href="/preview/c" className={`${display} flex items-center gap-2 text-[1.25rem] font-[800] tracking-[-0.02em]`}>
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-[#f2b544] text-[1rem]">EA</span> East Africa Discover
        </Link>
        <nav aria-label="Main" className="hidden gap-2 text-[0.9375rem] font-medium md:flex">
          {[['Destinations', '/destinations'], ['Journeys', '/experiences'], ['Seasons', '/seasons'], ['Help', '/faqs']].map(([l, h]) => <a key={h} href={h} className="rounded-full px-4 py-2 hover:bg-black/5">{l}</a>)}
        </nav>
        <a href="/plan" className="rounded-full bg-[#14201c] px-5 py-2.5 text-[0.9375rem] font-semibold text-white">Plan a trip</a>
      </header>

      {/* Hero: headline + trip finder, bento of colour-framed photos */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 pb-16 pt-6 md:px-10 lg:grid-cols-2 lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-[#0a6766]/10 px-4 py-1.5 text-[0.875rem] font-semibold text-[#0a6766]">Kenya · Tanzania · Zanzibar · Uganda · Rwanda</p>
          <h1 className={`${display} mt-5 text-[clamp(3rem,7.2vw,6.5rem)] font-[800] leading-[0.95] tracking-[-0.04em]`}>
            Your East Africa, <span className="relative whitespace-nowrap text-[#0a6766]">made easy<svg aria-hidden viewBox="0 0 300 20" className="absolute -bottom-2 left-0 h-3 w-full text-[#f2b544]" preserveAspectRatio="none"><path d="M2 14C80 4 200 4 298 12" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></span>.
          </h1>
          <p className="mt-6 max-w-[44ch] text-[1.125rem] leading-[1.6] text-[#14201c]/75">Safaris, gorillas, mountains and beaches, from verified local partners. Tell us what you like and we’ll shape the trip with you.</p>

          <form action="/plan" method="get" className="mt-8 grid gap-2 rounded-[28px] bg-white p-2 shadow-[0_18px_40px_-22px_rgba(20,32,28,0.35)] ring-1 ring-black/5 sm:grid-cols-[1fr_1fr_auto]">
            <label className="sr-only" htmlFor="c-where">Where to</label>
            <select id="c-where" name="where" defaultValue="" className={selectCls}>
              <option value="">Anywhere</option><option value="kenya">Kenya</option><option value="tanzania">Tanzania</option><option value="zanzibar">Zanzibar</option><option value="uganda">Uganda</option><option value="rwanda">Rwanda</option>
            </select>
            <label className="sr-only" htmlFor="c-when">When</label>
            <select id="c-when" name="month" defaultValue="" className={selectCls}>
              <option value="">Any month</option>{['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => <option key={m}>{m}</option>)}
            </select>
            <button type="submit" className="rounded-full bg-[#b24e2b] px-7 py-3.5 text-[1rem] font-semibold text-white transition hover:bg-[#963f21] active:scale-[0.98]">Start planning</button>
          </form>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] font-medium text-[#14201c]/75">
            {['Verified local partners', 'Prices shown in your currency', 'Nothing added on top of the price'].map((t) => (
              <li key={t} className="flex items-center gap-2"><span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-[#1f5e3b] text-[0.6875rem] text-white">✓</span>{t}</li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {tiles.map((t, i) => (
            <figure key={t.img} className={`relative overflow-hidden rounded-[28px] p-1.5 ${t.className}`} style={{ background: t.bg }}>
              <div className="relative h-full w-full overflow-hidden rounded-[22px]"><Photo id={t.img} sizes="(min-width:1024px) 22vw, 45vw" priority={i === 0} position={t.pos} /></div>
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-[0.8125rem] font-semibold text-[#14201c]">{t.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Section: pick your kind of trip */}
      <section aria-labelledby="kinds" className="mx-auto max-w-[1440px] px-5 pb-24 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="kinds" className={`${display} text-[clamp(2.2rem,4.5vw,3.75rem)] font-[800] leading-[1] tracking-[-0.035em]`}>What kind of trip?</h2>
          <a href="/experiences" className="rounded-full bg-black/5 px-5 py-2.5 font-semibold hover:bg-black/10">See all journeys →</a>
        </div>
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {kinds.map((k) => (
            <li key={k.title} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-auto">
              <a href={k.href} className="group block overflow-hidden rounded-[28px] transition duration-300 hover:-translate-y-1 active:scale-[0.98]" style={{ background: k.bg, color: k.fg }}>
                <div className="relative m-1.5 aspect-[4/5] overflow-hidden rounded-[22px]"><Photo id={k.img} sizes="(min-width:768px) 18vw, 72vw" className="transition duration-700 group-hover:scale-105" /></div>
                <div className="px-5 pb-5 pt-3">
                  <h3 className={`${display} text-[1.5rem] font-[800] tracking-[-0.02em]`}>{k.title}</h3>
                  <p className="mt-0.5 text-[0.9375rem] opacity-95">{k.sub}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="h-16" />
      <Switcher current="c" />
    </div>
  );
}
