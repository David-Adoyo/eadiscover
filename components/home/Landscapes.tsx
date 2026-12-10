import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';

const cards: { title: string; line: string; places: string; where: string; image: ImageId; href: string; position?: string }[] = [
  { title: 'Plains & the great herds', line: 'Game drives with guides who read the land.', places: 'Maasai Mara · Serengeti · Amboseli · Tarangire', where: 'Kenya · Tanzania', image: 'safari', href: '/experiences/safari', position: '30% 50%' },
  { title: 'Forests & summits', line: 'Gorilla treks at first light. Peaks above the cloud.', places: 'Bwindi · Volcanoes · Kilimanjaro · Rwenzori', where: 'Uganda · Rwanda · Tanzania', image: 'xpGorilla', href: '/experiences/adventure', position: '50% 30%' },
  { title: 'Islands & the coast', line: 'Reef water, dhows and old Swahili towns.', places: 'Zanzibar · Lamu · Diani · Mnemba', where: 'Zanzibar · Kenya coast', image: 'xpDhow', href: '/experiences/beaches' },
];

/** Page 2: an editorial header, then three photographs edge to edge that widen as you point at them. */
export function Landscapes() {
  return (
    <section id="landscapes" aria-labelledby="landscapes-title" className="home-page flex flex-col pb-[clamp(1.5rem,4svh,3rem)] pt-[calc(var(--header-h)+clamp(1.5rem,5svh,4rem))] lg:h-[100svh] lg:min-h-[48rem]">
      <div className="wrap grid gap-5 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p data-reveal className="text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-ochre-700">Three landscapes</p>
          <h2 id="landscapes-title" data-reveal style={{ ['--i' as string]: 1 }} className="display mt-3 text-display-lg text-forest-900">The plains, the forest, <em className="text-ochre-700">the coast.</em></h2>
        </div>
        <div data-reveal style={{ ['--i' as string]: 2 }} className="md:col-span-4 md:col-start-9">
          <p className="text-lead text-stone-600">Most journeys here are made of all three. Start with the one that pulls hardest.</p>
          <Link href="/experiences" className="group mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-forest-900">
            <span className="link-underline">All experiences</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-[var(--duration-base)] group-hover:translate-x-1"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        </div>
      </div>
      <ul className="snap-row mt-8 auto-cols-[84%] gap-1.5 px-[var(--gutter)] scroll-px-[var(--gutter)] sm:auto-cols-[46%] md:mt-12 lg:flex lg:min-h-0 lg:flex-1 lg:overflow-visible lg:px-1.5">
        {cards.map((c, i) => (
          <li key={c.href} className="lg:flex lg:min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-[900ms] lg:ease-[var(--ease-out-premium)] lg:has-[:hover]:flex-[1.8] lg:has-[:focus-visible]:flex-[1.8]">
            <Link href={c.href} className="on-dark group relative block aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-card)] bg-forest-900 text-ivory-50 lg:aspect-auto lg:h-full lg:rounded-[6px]">
              <Photo id={c.image} sizes="(min-width:1024px) 60vw, 84vw" position={c.position} className="transition-transform duration-[1600ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.04]" />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,22,19,0.82),rgba(10,22,19,0.15)_55%,rgba(10,22,19,0.25))]" />
              <span className="absolute left-5 top-5 text-[0.8125rem] font-medium tabular-nums text-ivory-50/85 md:left-7 md:top-7">{String(i + 1).padStart(2, '0')} — {c.where}</span>
              <span className="absolute inset-x-5 bottom-5 block md:inset-x-7 md:bottom-7">
                <span className="display block text-[clamp(2rem,1.3rem+2.2vw,3.5rem)] leading-[0.95]">{c.title}</span>
                <span className="mt-2 block max-w-[32ch] text-[0.9375rem] text-ivory-50/85">{c.line}</span>
                <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-[700ms] ease-[var(--ease-out-premium)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                  <span className="overflow-hidden"><span className="block pt-4 text-[0.8125rem] font-medium tracking-[0.02em] text-ochre-200">{c.places}</span></span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
