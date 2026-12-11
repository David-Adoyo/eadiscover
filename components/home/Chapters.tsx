import Link from 'next/link';
import { ArtDirected } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';

// Seasons follow the sourced guidance in lib/data.ts. They vary year to year.
const chapters: { n: string; title: string; place: string; line: string; image: ImageId; href: string; cta: string; position?: string }[] = [
  { n: '01', title: 'The Plains', place: 'Serengeti & Maasai Mara', line: 'In the dry months the herds reach the Mara River, and the plains go quiet before every crossing.', image: 'zebras', href: '/destinations/tanzania/serengeti', cta: 'Into the Serengeti', position: '50% 45%' },
  { n: '02', title: 'The Forest', place: 'Bwindi, Uganda · Volcanoes, Rwanda', line: 'A walk through wet green forest, sometimes for hours, then one hour with a family of mountain gorillas.', image: 'ugBwindi', href: '/destinations/uganda/bwindi', cta: 'Into the forest' },
  { n: '03', title: 'The Summit', place: 'Kilimanjaro, Tanzania', line: 'Africa’s highest mountain, climbed slowly from farmland and rainforest to scree, snow and ice.', image: 'mountains', href: '/destinations/tanzania/kilimanjaro', cta: 'Climb Kilimanjaro' },
  { n: '04', title: 'The Coast', place: 'Zanzibar · Diani · Lamu', line: 'After the dust, the Indian Ocean: white sand, warm reef water and old Swahili towns.', image: 'keDiani', href: '/destinations/zanzibar', cta: 'Down to the coast' },
];

/**
 * Page 2: four scenes that stack like reels of film. Each one holds the screen,
 * and the next slides up over it as you scroll (sticky, no script).
 */
export function Chapters() {
  return (
    <section id="landscapes" aria-label="Four landscapes" className="relative">
      {chapters.map((c, i) => (
        <article
          key={c.n}
          aria-labelledby={`ch-${c.n}`}
          className="home-page on-dark sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden bg-forest-950 text-ivory-50 shadow-[0_-30px_60px_-20px_rgba(0,0,0,0.6)]"
          style={{ zIndex: i + 1 }}
        >
          <div className="absolute inset-0"><ArtDirected id={c.image} priority={false} position={c.position} positionDesktopOnly /></div>
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(32,27,22,0.95)_0%,rgba(32,27,22,0.72)_34%,rgba(32,27,22,0.25)_62%,rgba(32,27,22,0.05)_78%,rgba(32,27,22,0.35)_100%)]" />
          <div className="wrap relative flex h-full flex-col justify-end pb-[max(5rem,11svh)]">
            <p data-reveal className="caps text-[0.625rem] tracking-[0.3em] text-ochre-200 md:text-[0.75rem]">Chapter {c.n} · {c.place}</p>
            <h2 id={`ch-${c.n}`} data-reveal style={{ ['--i' as string]: 1 }} className="display title-cine mt-4 text-[clamp(2.6rem,0.6rem+8.4vw,9rem)] leading-[0.86]">{c.title}</h2>
            <div data-reveal style={{ ['--i' as string]: 2 }} className="mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[44ch] text-[1rem] leading-[1.6] text-ivory-50/90 md:text-[1.125rem]">{c.line}</p>
              <Link href={c.href} className="caps group/btn inline-flex min-h-12 shrink-0 items-center gap-2 text-[0.75rem]">
                <span className="link-underline pb-1">{c.cta}</span>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover/btn:translate-x-1"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
            </div>
          </div>
          <p aria-hidden className="caps absolute left-[var(--gutter)] top-[calc(var(--header-h)+1.25rem)] text-[0.625rem] tabular-nums tracking-[0.3em] text-ivory-50/70">{c.n} / 04</p>
        </article>
      ))}
    </section>
  );
}
