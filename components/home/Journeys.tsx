import { Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';
import { JourneyCarousel, type JourneyItem } from './JourneyCarousel';

// Seasons follow the sourced guidance in lib/data.ts (seasonPicks). They vary year to year.
const journeys: (Omit<JourneyItem, 'image'> & { image: ImageId; position?: string })[] = [
  { key: 'migration', tab: 'The migration', label: 'Kenya & Tanzania · usually July to October', title: 'Follow the river crossings', body: 'In the dry months the herds reach the Mara River. A guide who knows the crossing points turns long hours of waiting into the right few minutes.', cta: 'Plan a migration safari', href: '/plan?journey=migration', image: 'tanzania', position: '50% 60%' },
  { key: 'gorillas', tab: 'Gorillas', label: 'Uganda & Rwanda · year-round, firmer trails in the dry months', title: 'An hour with a gorilla family', body: 'Permits are limited and treks can take one hour or several. Rangers lead a small group to one habituated family — and that hour is why people come back.', cta: 'Plan a gorilla trek', href: '/plan?journey=gorillas', image: 'uganda', position: '30% 40%' },
  { key: 'kilimanjaro', tab: 'Kilimanjaro', label: 'Tanzania · clearest January to March and June to October', title: 'Africa’s highest summit, slowly', body: 'Longer routes give your body time to adjust to the altitude. Choose the number of days first, then the route that fits them.', cta: 'Plan a Kilimanjaro climb', href: '/plan?journey=kilimanjaro', image: 'mountains' },
  { key: 'coast', tab: 'Zanzibar', label: 'Zanzibar, Tanzania · driest June to October', title: 'Slow days on the coast', body: 'Stone Town’s lanes in the morning, a dhow at dusk and a lagoon in between. A gentle way to end a safari.', cta: 'Plan time on the coast', href: '/plan?journey=coast', image: 'zanzibar' },
  { key: 'celebrations', tab: 'Celebrations', label: 'Across the region · any season', title: 'Honeymoons & milestones', body: 'A table on the plains, a beach for two, the whole family together for a birthday. Tell us the occasion and we’ll shape the trip around it.', cta: 'Plan a celebration', href: '/celebrations', image: 'celebrations' },
];

/** Page 3: one region, many journeys — a tabbed carousel with inset story panels. */
export function Journeys() {
  const items: JourneyItem[] = journeys.map(({ image, position, ...j }) => ({ ...j, image: <Photo id={image} sizes="(min-width:768px) 72rem, 90vw" position={position} /> }));
  return (
    <section id="journeys" aria-labelledby="journeys-title" className="home-page flex flex-col justify-center overflow-hidden pb-[clamp(2rem,5svh,3.5rem)] pt-[calc(var(--header-h)+clamp(1rem,4svh,3rem))]">
      <div className="wrap text-center">
        <h2 id="journeys-title" data-reveal className="display mx-auto text-display-md text-forest-900">One region. <em className="text-ochre-700">Many journeys.</em></h2>
        <p data-reveal style={{ ['--i' as string]: 1 }} className="mx-auto mt-4 max-w-[56ch] text-lead text-stone-600">Five ways people travel East Africa. Pick one to see how it comes together.</p>
      </div>
      <JourneyCarousel items={items} />
    </section>
  );
}
