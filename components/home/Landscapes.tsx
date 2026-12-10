import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import type { ImageId } from '@/lib/images.generated';

const cards: { title: string; line: string; places: string; where: string; image: ImageId; href: string; position?: string }[] = [
  { title: 'Plains & the great herds', line: 'Game drives with guides who read the land.', places: 'Maasai Mara · Serengeti · Amboseli · Tarangire', where: 'Kenya · Tanzania', image: 'safari', href: '/experiences/safari', position: '30% 50%' },
  { title: 'Forests & summits', line: 'Gorilla treks at first light. Peaks above the cloud.', places: 'Bwindi · Volcanoes · Kilimanjaro · Rwenzori', where: 'Uganda · Rwanda · Tanzania', image: 'xpGorilla', href: '/experiences/adventure', position: '50% 30%' },
  { title: 'Islands & the coast', line: 'Reef water, dhows and old Swahili towns.', places: 'Zanzibar · Lamu · Diani · Mnemba', where: 'Zanzibar · Kenya coast', image: 'xpDhow', href: '/experiences/beaches' },
];

/** Page 2: three tall cards that widen as you point at them (Pebble-style inset captions). */
export function Landscapes() {
  return (
    <section id="landscapes" aria-labelledby="landscapes-title" className="home-page flex flex-col justify-center pb-[clamp(2rem,5svh,3.5rem)] pt-[calc(var(--header-h)+clamp(1rem,4svh,3rem))] lg:h-[100svh] lg:min-h-[46rem]">
      <div className="wrap text-center">
        <h2 id="landscapes-title" data-reveal className="display mx-auto max-w-[22ch] text-display-md text-forest-900">The plains, the forest, <em className="text-ochre-700">the coast.</em></h2>
        <p data-reveal style={{ ['--i' as string]: 1 }} className="mx-auto mt-4 max-w-[60ch] text-lead text-stone-600">Most journeys here are made of three landscapes. Start with the one that pulls hardest.</p>
      </div>
      <ul className="wrap snap-row mt-10 auto-cols-[82%] gap-3 scroll-px-[var(--gutter)] sm:auto-cols-[46%] md:mt-10 lg:flex lg:min-h-0 lg:flex-1 lg:overflow-visible">
        {cards.map((c, i) => (
          <li key={c.href} data-reveal style={{ ['--i' as string]: i }} className="lg:flex lg:min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-[900ms] lg:ease-[var(--ease-out-premium)] lg:has-[:hover]:flex-[1.75] lg:has-[:focus-visible]:flex-[1.75]">
            <Link href={c.href} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-panel)] bg-forest-900 lg:aspect-auto lg:h-full">
              <Photo id={c.image} sizes="(min-width:1024px) 50vw, 82vw" position={c.position} className="transition-transform duration-[1400ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.05]" />
              <span className="glass absolute left-3 top-3 rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-ivory-50">{c.where}</span>
              <span className="absolute inset-x-2 bottom-2 block rounded-[var(--radius-card)] bg-sand-100 p-4 text-forest-900 md:p-5">
                <span className="flex items-start justify-between gap-4">
                  <span>
                    <span className="block text-[1.1875rem] font-semibold leading-tight tracking-[-0.02em] md:text-[1.375rem]">{c.title}</span>
                    <span className="mt-1 block text-[0.875rem] text-stone-600">{c.line}</span>
                  </span>
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-900 text-ivory-50 transition-transform duration-[var(--duration-base)] group-hover:-rotate-45">
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </span>
                <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-[600ms] ease-[var(--ease-out-premium)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                  <span className="overflow-hidden"><span className="block pt-3 text-[0.8125rem] font-medium text-ochre-700">{c.places}</span></span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6 text-center"><ButtonLink href="/experiences">Explore all experiences</ButtonLink></div>
    </section>
  );
}
