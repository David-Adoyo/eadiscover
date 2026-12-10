import { ArtDirected } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import { WordReveal } from '@/components/ui/WordReveal';
import { heroLine, heroStates } from '@/lib/eat';
import { HeroClock } from './HeroClock';
import { DesktopSearch, MobileSearch } from './SearchBar';

const positions = { dawn: '50% 55%', day: '50% 40%', golden: '50% 60%', night: '50% 50%' } as const;

export function Hero({ now, force }: { now: Date; force?: keyof typeof heroStates }) {
  const line = heroLine(now);
  if (force) { line.state = force; line.sentence = `It’s ${line.time} in Nairobi. ${heroStates[force].line}`; }
  const st = heroStates[line.state];
  const right = st.align === 'right';
  return (
    <section aria-labelledby="hero-title" className="on-dark relative isolate" data-hero-state={line.state}>
      <div className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden text-ivory-50 md:min-h-[max(100svh,720px)]">
        <div className="absolute inset-0 -z-10 animate-hero-settle bg-forest-900 will-change-transform">
          <ArtDirected id={st.image} position={positions[line.state]} />
        </div>
        {/* Scrims kept to the text zones only */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[85%] bg-gradient-to-t from-forest-950/85 via-forest-950/45 to-transparent md:h-[72%] md:from-forest-950/80 md:via-forest-950/35" />
        <div aria-hidden className={`absolute inset-y-0 -z-10 hidden w-2/3 md:block ${right ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'} from-forest-950/40 to-transparent`} />

        <div className="wrap pb-6 pt-28 md:pb-40 lg:pb-44">
          <div className={right ? 'md:ml-auto md:w-fit md:max-w-[46rem]' : ''}>
          <p className="eyebrow flex items-center gap-3 text-ivory-50/90" style={{ animation: 'rise 600ms var(--ease-out-premium) both' }}>
            <span className="inline-block h-px w-8 bg-ochre-500" aria-hidden />
            Kenya · Tanzania · Zanzibar · Uganda · Rwanda
          </p>
          <WordReveal id="hero-title" text="See East Africa *with the people who know it.*" className="display mt-5 max-w-[13ch] text-display-xl font-light md:max-w-[15ch]" start={1} />
          <p className="mt-5 max-w-[40ch] text-lead text-ivory-50/90" style={{ animation: 'rise 700ms 650ms var(--ease-out-premium) both' }}>
            Safaris, summits, islands and cities, planned with verified local guides.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3" style={{ animation: 'rise 700ms 780ms var(--ease-out-premium) both' }}>
            <ButtonLink href="/destinations" variant="light" arrow>Explore East Africa</ButtonLink>
            <span className="hidden sm:contents"><ButtonLink href="/plan" variant="outline-light">Plan Your Journey</ButtonLink></span>
          </div>
          <p className="mt-7 flex max-w-[56ch] items-start gap-2.5 text-[0.875rem] italic leading-snug text-ivory-50/85 md:mt-10" style={{ animation: 'rise 700ms 900ms var(--ease-out-premium) both' }}>
            <span className="mt-[0.45em] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-ochre-500" aria-hidden />
            <HeroClock initial={line.sentence} frozen={!!force} />
          </p>
          </div>
          <div className="mt-6 md:hidden"><MobileSearch /></div>
        </div>
      </div>
      <div className="wrap relative z-10 -mt-[4.75rem] hidden md:block">
        <DesktopSearch />
      </div>
    </section>
  );
}
