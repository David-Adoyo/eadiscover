import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { Points, Split, WidePhoto } from '@/components/pages/Editorial';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Responsible travel',
  description: 'How East Africa Discover works with local partners, the wildlife and community standards every listing must meet, and how to travel well in Kenya, Tanzania, Zanzibar, Uganda and Rwanda.',
  alternates: { canonical: '/responsible-travel' },
};

const model: [string, string][] = [
  ['Local businesses only', 'Partners are registered and licensed in the country they operate in, so the business running your trip is based where you travel.'],
  ['The partner keeps the most', 'Our commission is a share of the partner’s own services only. Park fees and permits, which fund conservation, carry no commission at all.'],
  ['Direct, not layered', 'You deal with the people who run the trip, not a chain of agents each taking a cut.'],
  ['Seen before it is sold', 'Every partner is verified and every listing is reviewed by a person before it is published.'],
];

const wildlife: [string, string][] = [
  ['No riding or handling', 'No elephant rides, walking with captive big cats, cub petting or holding wild animals for photographs.'],
  ['No shows or baiting', 'No animal performances, and no feeding or baiting wildlife to bring it closer.'],
  ['Park rules, always', 'Vehicles keep to permitted tracks and distances. Guides do not crowd or chase animals for a photograph.'],
  ['Primate treks done properly', 'Gorilla and chimpanzee treks follow the park authority’s rules on distance, group size and time with the animals, and nobody treks when unwell.'],
];

const travellers: [string, string][] = [
  ['Ask before a photograph', 'Ask people first and accept “no”. Never photograph children without a parent’s permission.'],
  ['Leave the plastic at home', 'Several countries in the region ban plastic carrier bags. Bring a reusable bottle and bag, and check your country guide before you pack.'],
  ['Take nothing but photographs', 'Leave shells, coral and plants where they are, and stay on marked trails.'],
  ['Give thoughtfully', 'Rather than handing out sweets or money in passing, ask your partner about established community projects you can support.'],
  ['Dress for the place', 'Cover shoulders and knees in towns, villages and places of worship, especially on the Swahili coast and in Zanzibar.'],
  ['Stay longer, see fewer places', 'Fewer moves mean less driving and flying, more time with one guide, and more of your spend in one community.'],
];

const measure: string[] = [
  'The share of each booking’s value that goes to the local partner.',
  'How much of that is park fees and permits paid to conservation authorities.',
  'How many partners are locally owned and run.',
];

export default function ResponsibleTravel() {
  return (
    <>
      <PageIntro eyebrow="Our approach" title={<>Travel that leaves <em>more behind</em></>} lede="More of what you spend should stay where you travel, wildlife should be watched and never handled, and the people you meet should be treated as hosts, not scenery. Here is how we put that into practice." />
      <WidePhoto id="mistyHills" />

      <Split id="model" title={<>How the money <em>moves</em></>} intro="The way a marketplace earns its money shapes everything else, so we start there.">
        <Points items={model} />
      </Split>

      <section aria-labelledby="wild-h" className="section on-dark bg-forest-900 text-ivory-50">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-ochre-200">Our standards</p>
            <h2 id="wild-h" className="display mt-3 text-display-md">What we will <em className="text-ochre-200">not</em> list</h2>
            <p className="mt-5 max-w-[42ch] text-ivory-50/80">Every listing is checked against these standards before it goes live. A trip that breaks them is removed, and a partner who breaks them repeatedly leaves the marketplace.</p>
          </div>
          <div className="lg:col-span-8"><Points items={wildlife} tone="dark" /></div>
        </div>
      </section>

      <Split id="you" title={<>How to travel <em>well</em></>} intro="Small habits that make a difference to the places and people you visit.">
        <Points items={travellers} />
      </Split>

      <Split id="measure" title={<>What we will <em>report</em></>} className="bg-sand-100" intro="We do not have bookings to report on yet, so we will not publish figures we cannot back up. Once paid bookings begin, we will publish each year:">
        <ul className="space-y-0">
          {measure.map((m) => <li key={m} className="border-t border-forest-900/15 py-5 text-[1.0625rem] text-charcoal-900">{m}</li>)}
        </ul>
        <p className="mt-8 text-stone-600">The full standards for travellers, partners and shared photos are in our <Link href="/legal/house-rules" className="link-underline font-medium text-forest-900">House rules</Link>.</p>
        <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/plan" arrow>Plan a journey</ButtonLink><ButtonLink href="/contact" variant="secondary">Suggest an improvement</ButtonLink></div>
      </Split>
    </>
  );
}
