import Link from 'next/link';
import { ArtDirected, Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';
import { archivo } from '../fonts';
import { Switcher } from '../Switcher';

/* Direction B — Cinematic. Near-black, expanded caps (Archivo), slow drift, chapters that stack like scenes. */
const chapters: { n: string; title: string; place: string; line: string; img: ImageId; href: string; pos?: string }[] = [
  { n: '01', title: 'The Plains', place: 'Serengeti & Maasai Mara', line: 'In the dry months the herds reach the Mara River, and the plains go quiet before every crossing.', img: 'tanzania', href: '/destinations/tanzania' },
  { n: '02', title: 'The Forest', place: 'Bwindi, Uganda', line: 'A walk through wet green forest, sometimes for hours, then an hour with a family of mountain gorillas.', img: 'ugBwindi', href: '/destinations/uganda' },
  { n: '03', title: 'The Summit', place: 'Kilimanjaro, Tanzania', line: 'Africa’s highest mountain, climbed slowly from farmland and rainforest to snow and ice.', img: 'mountains', href: '/destinations/tanzania' },
  { n: '04', title: 'The Coast', place: 'Diani & Zanzibar', line: 'After the dust, the Indian Ocean: white sand, warm reef water and old Swahili towns.', img: 'keDiani', href: '/destinations/zanzibar' },
];

const caps = "font-[family-name:var(--font-archivo)] uppercase [font-stretch:125%]";

export default function DirectionB() {
  return (
    <div className={`${archivo.variable} min-h-svh bg-[#0b0f0e] font-sans text-[#efe9df]`}>
      <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-[#0b0f0e]/70 to-transparent">
        <div className="flex items-center justify-between px-5 py-5 md:px-10">
          <Link href="/preview/b" className={`${caps} text-[0.8125rem] font-[700] tracking-[0.08em] md:text-[0.9375rem]`}>East Africa Discover</Link>
          <nav aria-label="Main" className={`${caps} hidden gap-8 text-[0.75rem] tracking-[0.16em] md:flex`}>
            <a href="/destinations">Places</a><a href="/experiences">Journeys</a><a href="/seasons">Seasons</a>
          </nav>
          <a href="/plan" className={`${caps} whitespace-nowrap border-b border-current pb-1 text-[0.6875rem] tracking-[0.14em] md:text-[0.75rem]`}>Plan<span className="hidden sm:inline"> a journey</span></a>
        </div>
      </header>

      {/* Hero: full bleed, letterbox bars, slow drift */}
      <section aria-labelledby="b-h" className="relative h-[100svh] min-h-[36rem] overflow-hidden">
        <div className="absolute inset-0 animate-hero-drift"><ArtDirected id="zebras" position="50% 45%" /></div>
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(11,15,14,0.45)_0%,rgba(11,15,14,0.55)_55%,rgba(11,15,14,0.9)_100%)]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-[7svh] bg-[#0b0f0e]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[7svh] bg-[#0b0f0e]" />
        <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
          <p className={`${caps} text-[0.75rem] tracking-[0.4em] text-[#efe9df]/80`}>Kenya · Tanzania · Zanzibar · Uganda · Rwanda</p>
          <h1 id="b-h" className={`${caps} mt-5 text-[clamp(2.6rem,10.5vw,10rem)] font-[800] leading-[0.86] tracking-[-0.01em]`}>East<br />Africa</h1>
          <p className="mt-6 max-w-[40ch] text-[1.0625rem] leading-[1.6] text-[#efe9df] [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">Five countries. Plains, forest, summit and sea. Planned with verified local partners.</p>
          <a href="/plan" className={`${caps} mt-9 rounded-full bg-[#efe9df] px-8 py-4 text-[0.8125rem] font-[700] tracking-[0.14em] text-[#0b0f0e] transition hover:bg-white`}>Begin your journey</a>
        </div>
        <div className="absolute inset-x-0 bottom-[calc(7svh+1rem)] flex items-end justify-between px-5 md:px-10">
          <p className={`${caps} text-[0.6875rem] tracking-[0.3em] text-[#efe9df]/70`}>Scroll · Four chapters</p>
          <p className="text-[0.75rem] text-[#efe9df]/60">Zebras in the Serengeti</p>
        </div>
      </section>

      {/* Section: chapters that stack over each other as you scroll */}
      <section aria-label="Four chapters">
        {chapters.map((c, i) => (
          <article key={c.n} aria-labelledby={`ch-${c.n}`} className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden" style={{ zIndex: i + 1 }}>
            <div className="absolute inset-0"><Photo id={c.img} sizes="100vw" position={c.pos} /></div>
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,15,14,0.92)_0%,rgba(11,15,14,0.35)_45%,rgba(11,15,14,0.1)_100%)]" />
            <div className="relative flex h-full flex-col justify-end px-5 pb-[max(6rem,12svh)] md:px-10">
              <p className={`${caps} text-[0.75rem] tracking-[0.3em] text-[#e2b77a]`}>Chapter {c.n} · {c.place}</p>
              <h2 id={`ch-${c.n}`} className={`${caps} mt-3 text-[clamp(2.4rem,8vw,7.5rem)] font-[800] leading-[0.88]`}>{c.title}</h2>
              <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
                <p className="max-w-[46ch] text-[1.0625rem] leading-[1.6] text-[#efe9df]/85">{c.line}</p>
                <a href={c.href} className={`${caps} border-b border-current pb-1 text-[0.75rem] tracking-[0.16em]`}>Explore →</a>
              </div>
            </div>
          </article>
        ))}
      </section>
      <section className="relative z-10 bg-[#0b0f0e] px-5 py-24 text-center md:py-32">
        <p className={`${caps} text-[clamp(1.8rem,5vw,4rem)] font-[800] leading-[0.95]`}>Your journey,<br />your pace.</p>
        <a href="/plan" className={`${caps} mt-8 inline-block rounded-full bg-[#e2b77a] px-8 py-4 text-[0.8125rem] font-[700] tracking-[0.14em] text-[#0b0f0e]`}>Plan a journey</a>
        <div className="h-16" />
      </section>
      <Switcher current="b" />
    </div>
  );
}
