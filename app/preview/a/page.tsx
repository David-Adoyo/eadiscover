import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { caveat, fraunces } from '../fonts';
import { Switcher } from '../Switcher';

/* Direction A — Safari journal. Paper, ink and red earth; Fraunces for display, Caveat for field notes. */
const paper = 'bg-[#f3ede2]';
const ink = 'text-[#1f1b16]';
const earth = 'text-[#a4472a]';

function Note({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-[family-name:var(--font-caveat)] text-[1.5rem] leading-[1.1] text-[#a4472a] ${className}`}>{children}</p>;
}
function Arrow({ className = '' }: { className?: string }) {
  return <svg aria-hidden viewBox="0 0 80 40" fill="none" className={className}><path d="M2 6c18 2 40 10 56 26" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M50 30l9 3-2-9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function DirectionA() {
  return (
    <div className={`${fraunces.variable} ${caveat.variable} ${paper} ${ink} min-h-svh font-sans`}>
      {/* Masthead */}
      <header className="border-b border-[#1f1b16]/15">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10">
          <Link href="/preview/a" className="font-[family-name:var(--font-fraunces)] text-[1.375rem] font-semibold tracking-[-0.01em] [font-variation-settings:'opsz'_48]">East Africa <em className="font-normal">Discover</em></Link>
          <nav aria-label="Main" className="hidden gap-8 text-[0.9375rem] md:flex">
            <a href="/destinations" className="hover:underline">Destinations</a><a href="/experiences" className="hover:underline">Journeys</a><a href="/seasons" className="hover:underline">Seasons</a><a href="/stories" className="hover:underline">Field notes</a>
          </nav>
          <a href="/plan" className="rounded-full bg-[#1f1b16] px-5 py-2.5 text-[0.9375rem] font-medium text-[#f3ede2]">Plan a journey</a>
        </div>
      </header>

      {/* Hero: asymmetric spread */}
      <section className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-16 pt-8 md:grid-cols-12 md:gap-6 md:px-10 md:pb-24 md:pt-12">
        <div className="md:col-span-6 md:pt-6">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.75rem] uppercase tracking-[0.18em] md:text-[0.8125rem]"><span className={`${earth} whitespace-nowrap`}>No. 01</span><span className="hidden h-px w-10 bg-current opacity-40 sm:block" /><span>Kenya · Tanzania · Zanzibar · Uganda · Rwanda</span></p>
          <h1 className="mt-6 font-[family-name:var(--font-fraunces)] text-[clamp(3.2rem,8.4vw,8.5rem)] font-[350] leading-[0.92] tracking-[-0.035em] [font-variation-settings:'opsz'_144]">
            Go where the land <em className={`font-[300] ${earth}`}>still</em> sets the pace.
          </h1>
          <p className="mt-8 max-w-[44ch] text-[1.125rem] leading-[1.6] text-[#1f1b16]/80">
            A field journal of East Africa: where to go, when the land is at its best, and how to travel it slowly, with verified local partners.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a href="/plan" className="rounded-full bg-[#a4472a] px-7 py-3.5 font-medium text-[#f3ede2] transition hover:bg-[#8a3a21]">Plan a journey</a>
            <a href="/destinations" className="font-medium underline decoration-[#a4472a] decoration-2 underline-offset-[6px]">Read the guides</a>
          </div>
        </div>

        <div className="relative md:col-span-6 md:col-start-7">
          <figure className="relative ml-auto aspect-[4/5] w-[88%] overflow-hidden md:w-[82%]">
            <Photo id="keMaraLion" sizes="(min-width:768px) 40vw, 88vw" priority position="50% 35%" />
          </figure>
          <figcaption className="mt-2 text-right text-[0.8125rem] text-[#1f1b16]/75">Maasai Mara, Kenya</figcaption>
          <figure className="absolute -bottom-6 left-0 w-[52%] rotate-[-2deg] bg-white p-2 pb-8 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.35)] md:-bottom-10 md:w-[46%]">
            <div className="relative aspect-[4/3] overflow-hidden"><Photo id="zbJambianiDhow" sizes="(min-width:768px) 22vw, 52vw" position="40% 55%" /></div>
            <figcaption><Note className="absolute -bottom-1 left-3 text-[1.25rem]">Jambiani, low tide</Note></figcaption>
          </figure>
          <div className="pointer-events-none absolute -left-2 top-6 hidden w-44 md:block">
            <Note>The herds reach the Mara River from about July.</Note>
            <Arrow className="ml-10 mt-1 h-10 w-20 text-[#a4472a]" />
          </div>
        </div>
      </section>

      {/* Section: field notes, editorial staggered layout */}
      <section aria-labelledby="fn" className="border-t border-[#1f1b16]/15">
        <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="fn" className="font-[family-name:var(--font-fraunces)] text-[clamp(2.4rem,5vw,4.5rem)] font-[350] leading-[0.95] tracking-[-0.03em] [font-variation-settings:'opsz'_144]">Field notes</h2>
            <p className="max-w-[38ch] text-[#1f1b16]/70">Five countries, three landscapes. Start with the one that pulls hardest.</p>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-12 md:gap-6">
            <article className="md:col-span-7">
              <div className="relative aspect-[3/2] overflow-hidden"><Photo id="tzNgorongoro" sizes="(min-width:768px) 58vw, 100vw" /></div>
              <p className={`mt-4 text-[0.8125rem] uppercase tracking-[0.18em] ${earth}`}>The plains</p>
              <h3 className="mt-2 font-[family-name:var(--font-fraunces)] text-[2rem] font-[400] leading-[1.05] tracking-[-0.02em]">Mist on the crater floor</h3>
              <p className="mt-3 max-w-[56ch] leading-[1.65] text-[#1f1b16]/80"><span className="float-left mr-2 mt-1 font-[family-name:var(--font-fraunces)] text-[3.4rem] leading-[0.8] text-[#a4472a]">I</span>nside the Ngorongoro Crater, zebra graze the green slopes while cloud spills over the rim. Morning here is quiet, cool and worth the early start.</p>
              <a href="/destinations/tanzania" className="mt-4 inline-block font-medium underline decoration-[#a4472a] decoration-2 underline-offset-[6px]">Tanzania guide</a>
            </article>

            <div className="grid gap-10 md:col-span-5 md:pt-24">
              <article className="grid grid-cols-5 gap-4">
                <div className="relative col-span-2 aspect-[3/4] overflow-hidden"><Photo id="rwNyungwe" sizes="(min-width:768px) 16vw, 40vw" /></div>
                <div className="col-span-3 self-end">
                  <p className={`text-[0.8125rem] uppercase tracking-[0.18em] ${earth}`}>The forest</p>
                  <h3 className="mt-2 font-[family-name:var(--font-fraunces)] text-[1.5rem] leading-[1.1]">Nyungwe, under the canopy</h3>
                  <a href="/destinations/rwanda" className="mt-2 inline-block text-[0.9375rem] underline underline-offset-4">Rwanda guide</a>
                </div>
              </article>
              <article className="grid grid-cols-5 gap-4">
                <div className="relative col-span-3 aspect-[4/3] overflow-hidden"><Photo id="keTsavo" sizes="(min-width:768px) 24vw, 60vw" className="grayscale" /></div>
                <div className="col-span-2 self-end">
                  <p className={`text-[0.8125rem] uppercase tracking-[0.18em] ${earth}`}>Red earth</p>
                  <h3 className="mt-2 font-[family-name:var(--font-fraunces)] text-[1.5rem] leading-[1.1]">Tsavo’s red elephants</h3>
                  <Note className="mt-2 text-[1.25rem]">It’s the dust that colours them.</Note>
                </div>
              </article>
              <article>
                <div className="relative aspect-[16/9] overflow-hidden"><Photo id="keDiani" sizes="(min-width:768px) 40vw, 100vw" /></div>
                <p className={`mt-3 text-[0.8125rem] uppercase tracking-[0.18em] ${earth}`}>The coast</p>
                <h3 className="mt-1 font-[family-name:var(--font-fraunces)] text-[1.5rem] leading-[1.1]">Diani, after the safari</h3>
              </article>
            </div>
          </div>
        </div>
      </section>
      <div className="h-24" />
      <Switcher current="a" />
    </div>
  );
}
