import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { Points, Split, WidePhoto } from '@/components/pages/Editorial';
import { MarketGrid } from '@/components/pages/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { site, isPlaceholder } from '@/config/site';

export const metadata: Metadata = {
  title: 'About us',
  description: 'East Africa Discover connects travellers with verified local experts across Kenya, Tanzania, Zanzibar, Uganda and Rwanda. How it works, what we promise and where we are today.',
  alternates: { canonical: '/about' },
};

const travellers: [string, string][] = [
  ['Read the guides', 'Every country and place has a guide: what it is like, when to go, how to get there, and the entry and health rules, linked to the official source.'],
  ['Find a trip or ask for one', 'Browse trips from verified partners, each with its route, where you stay and a full price table. Or tell us what you want and we plan it with you.'],
  ['Talk to a person', 'Every enquiry is read by a person on our team, who replies by email. No bots answer for us.'],
  ['Book with the partner', 'You book on the site with the partner who runs the trip. Their cancellation policy is shown before you commit.'],
];

const partners: [string, string][] = [
  ['Apply and get verified', 'We check identity, registration, tourism licence, insurance and references before anyone can publish.'],
  ['List trips your way', 'Partners set their own routes, prices by season and group size, and cancellation policy. Our team reviews every listing.'],
  ['Clear commission', 'Commission is a percentage of the partner’s own services. Park fees and permits carry none. Every booking shows the full split.'],
  ['Fair placement', 'Commission never decides where a trip appears in search.'],
];

const promises: [string, string][] = [
  ['Nothing invented', 'No made-up reviews, ratings, traveller counts or quotes. Examples are labelled “Sample”.'],
  ['The price is the price', 'What you see is what you pay. Our commission comes from the partner’s share, never on top.'],
  ['Sources with dates', 'Rules that matter before you fly link to the official source, with the date we checked them.'],
  ['Local first', 'We work with businesses based in the countries they operate in, so more of what you spend stays there.'],
];

const today: [string, string][] = [
  ['Live now', 'Guides to all five destinations, the seasons planner, journey planning by enquiry, partner applications and verification, and trip listings.'],
  ['In test mode', 'Online payment. The booking system is built, but no real card is charged until our payment provider is connected. Trips start as an enquiry.'],
  ['Coming next', 'Our first verified partners’ trips, traveller reviews from completed bookings, and stories from the region.'],
];

export default function About() {
  const legal = site.company.legalName;
  return (
    <>
      <PageIntro eyebrow="About" title={<>The best of East Africa, with the people who <em>know it</em></>} lede="East Africa Discover is a marketplace for travel in Kenya, Tanzania, Zanzibar, Uganda and Rwanda. We write honest guides and connect you directly with local experts we have verified." />
      <WidePhoto id="keMaraDawn" position="50% 60%" />

      <Split id="why" title={<>Why we <em>exist</em></>}>
        <div className="max-w-[62ch] space-y-5 text-[1.125rem] leading-[1.7] text-charcoal-900">
          <p>The people who know East Africa best are the guides, trackers, skippers and hosts who live there. Too often, travellers reach them only through several layers of agents, and the person running the trip receives a small part of the price.</p>
          <p>We want the opposite: a clear route from you to the local business that actually runs your trip, with guides you can trust, prices you can read and rules written in plain language.</p>
          <p>We cover five places that are often travelled together: the Serengeti and Maasai Mara, the gorilla forests of Uganda and Rwanda, Kilimanjaro and Mount Kenya, and the Swahili coast from Lamu to Zanzibar.</p>
        </div>
      </Split>

      <section aria-labelledby="how-h" className="section on-dark bg-forest-900 text-ivory-50">
        <div className="wrap">
          <p className="eyebrow text-ochre-200">How it works</p>
          <h2 id="how-h" className="display mt-3 text-display-lg">For <em className="text-ochre-200">travellers</em></h2>
          <div className="mt-12"><Points items={travellers} tone="dark" /></div>
          <h2 className="display mt-20 text-display-lg">For <em className="text-ochre-200">partners</em></h2>
          <div className="mt-12"><Points items={partners} tone="dark" /></div>
          <div className="mt-12 flex flex-wrap gap-3"><ButtonLink href="/plan" variant="ochre" arrow>Plan a journey</ButtonLink><ButtonLink href="/partners" variant="outline-light">Become a partner</ButtonLink></div>
        </div>
      </section>

      <Split id="role" title={<>Who does <em>what</em></>} intro="Knowing who is responsible for what matters when you are far from home.">
        <dl className="grid gap-8 sm:grid-cols-2">
          <div className="border-t border-forest-900/15 pt-5"><dt className="font-semibold text-forest-900">We run the marketplace</dt><dd className="mt-2 text-stone-600">We verify partners, review and publish their trips, answer enquiries, and handle bookings and payments once they are live.</dd></div>
          <div className="border-t border-forest-900/15 pt-5"><dt className="font-semibold text-forest-900">Partners run the trips</dt><dd className="mt-2 text-stone-600">The partner named on a trip operates it: the route, vehicles, guides, lodges and your safety on the ground.</dd></div>
        </dl>
        <p className="mt-8 text-stone-600">The details are in our <Link href="/legal/terms" className="link-underline font-medium text-forest-900">Terms of use</Link> and <Link href="/legal/partner-terms" className="link-underline font-medium text-forest-900">Partner terms</Link>.</p>
      </Split>

      <Split id="promises" title={<>What we <em>promise</em></>} className="bg-sand-100">
        <Points items={promises} />
        <p className="mt-10 text-stone-600">See how we check partners and handle prices on <Link href="/trust" className="link-underline font-medium text-forest-900">Travel with confidence</Link>, and the standards everyone agrees to in our <Link href="/legal/house-rules" className="link-underline font-medium text-forest-900">House rules</Link>.</p>
      </Split>

      <Split id="today" title={<>Where we are <em>today</em></>} intro="We would rather tell you what is not finished than pretend it is.">
        <ul className="space-y-0">
          {today.map(([t, d]) => (
            <li key={t} className="grid gap-2 border-t border-forest-900/15 py-6 sm:grid-cols-[10rem_1fr]">
              <p className="caps text-[0.6875rem] tracking-[0.14em] text-ochre-700">{t}</p>
              <p className="text-charcoal-900">{d}</p>
            </li>
          ))}
        </ul>
        {!isPlaceholder(legal) && <p className="mt-8 text-[0.9375rem] text-stone-600">East Africa Discover is operated by {legal}.</p>}
      </Split>

      <MarketGrid />
    </>
  );
}
