import type { Metadata } from 'next';
import Link from 'next/link';
import { CinemaHero } from '@/components/guide/CinemaHero';
import { Points, Split } from '@/components/pages/Editorial';
import { InsetCard } from '@/components/pages/Cards';
import { InterestForm } from '@/components/forms/InterestForm';
import { ButtonLink } from '@/components/ui/Button';
import { TripCard } from '@/components/listing/TripCard';
import { FxNote, FxRates } from '@/components/fx/Fx';
import { placeByKey } from '@/lib/guides/placeIndex';
import { findTrips } from '@/lib/trips';
import { getRates } from '@/lib/fx';
import { JsonLd, abs, pageMeta } from '@/lib/seo';

export const revalidate = 300;
export const metadata: Metadata = pageMeta({
  title: 'Honeymoons and celebrations in East Africa',
  description: 'Honeymoons, anniversaries, milestone birthdays and family gatherings in Kenya, Tanzania, Zanzibar, Uganda and Rwanda, shaped with verified local partners.',
  path: '/celebrations', image: 'celebrations',
});

const occasions: [string, string][] = [
  ['Honeymoons', 'A safari camp for the first days, the sea for the last. Time alone, without an itinerary that runs you ragged.'],
  ['Anniversaries and vow renewals', 'Somewhere you have always talked about, or back to where you first travelled together.'],
  ['Milestone birthdays', 'Sundowners on the plains, a dhow at dusk or a summit at sunrise. A day built around one person.'],
  ['Family gatherings', 'Three generations in one place: camps and houses with space, guides who are good with children, and short drives.'],
  ['Proposals', 'Tell us quietly. Your partner can arrange the place and the moment, and keep the secret.'],
  ['Weddings', 'Legal ceremonies have paperwork that differs by country. Many couples marry at home and celebrate here; we’ll check what applies with you.'],
];

const settings: [string, string][] = [
  ['kenya/maasai-mara', 'Sundowners and dawn balloon flights over the plains.'],
  ['zanzibar/east-coast', 'Lagoons, tides and a beach for two.'],
  ['kenya/lamu', 'Dhow sailing at sunset from a town with no cars.'],
  ['tanzania/ngorongoro', 'Farm lunches and cool evenings on the crater rim.'],
  ['rwanda/lake-kivu', 'Quiet water, islands and terraced hills.'],
  ['kenya/diani', 'White sand, warm water and long, slow days.'],
];

const tell: [string, string][] = [
  ['The occasion and the date', 'Whether there’s a day that has to be perfect, and any surprise we should keep.'],
  ['Who’s coming', 'Ages, anyone with mobility needs or dietary requirements, and who wants what.'],
  ['The pace', 'Early starts and long drives, or late breakfasts and one place for a week.'],
  ['A rough budget', 'A range is enough. It helps the partner suggest places that fit.'],
];

const promises: [string, string][] = [
  ['Verified partners only', 'Every partner who plans a celebration has passed our checks on identity, licences, insurance and references.'],
  ['No invented extras', 'You see what is included and what is not before you pay. Surprises are only the ones you asked for.'],
  ['Wildlife comes first', 'No animal encounters staged for photographs, whatever the occasion.'],
  ['A person reads every request', 'Your message is read by our team, who reply by email and introduce the right partner.'],
];

export default async function Celebrations() {
  const [trips, rates] = await Promise.all([findTrips({ type: 'celebration', limit: 6 }), getRates()]);
  const places = settings.map(([k, why]) => ({ p: placeByKey(k), why })).filter((x) => x.p);
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Places to celebrate in East Africa', itemListElement: places.map(({ p }, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/destinations/${p!.key}`), name: p!.name })) };
  return (
    <>
      <JsonLd data={ld} />
      <CinemaHero id="cel-title" title="Celebrate, differently" lede="Honeymoons, anniversaries, milestone birthdays and family gatherings, shaped around the occasion with local partners we have verified." image="celebrations" eyebrow="Celebrations" crumbs={[{ label: 'Home', href: '/' }, { label: 'Celebrations' }]} action={<ButtonLink href="#cel-ask" variant="ochre" arrow>Start planning</ButtonLink>} />

      <Split id="occasions" title={<>For every <em>occasion</em></>} intro="Tell us what you’re celebrating. The trip is shaped around it, not the other way round.">
        <Points items={occasions} />
      </Split>

      <section aria-labelledby="cel-where" className="section bg-sand-100">
        <div className="wrap">
          <h2 id="cel-where" className="display text-display-md text-forest-900">Where to <em className="text-ochre-700">celebrate</em></h2>
          <ul className="mt-10 grid gap-x-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {places.map(({ p, why }) => (
              <li key={p!.key}>
                <InsetCard href={`/destinations/${p!.key}`} image={p!.image} title={p!.name} tag={p!.country} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" />
                <p className="mt-3 max-w-[40ch] text-stone-600">{why}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {trips.length > 0 && (
        <section aria-labelledby="cel-trips" className="section">
          <div className="wrap">
            <FxRates rates={rates} />
            <h2 id="cel-trips" className="display text-display-md text-forest-900">Celebration trips from <em className="text-ochre-700">verified partners</em></h2>
            <ul className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <TripCard key={t.slug} t={t} />)}</ul>
            <FxNote rates={rates} className="mt-3" />
          </div>
        </section>
      )}

      <Split id="tell" title={<>What to tell <em>us</em></>} intro="Answer what you can. Nothing here commits you to anything.">
        <Points items={tell} />
      </Split>

      <Split id="promise" title={<>How we keep it <em>right</em></>} className="bg-sand-100">
        <Points items={promises} />
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <Link href="/trust" className="link-underline font-medium text-forest-900">How we check partners</Link>
          <Link href="/legal/cancellation" className="link-underline font-medium text-forest-900">Cancellation & refunds</Link>
          <Link href="/journeys" className="link-underline font-medium text-forest-900">Journey ideas</Link>
        </p>
      </Split>

      <section id="cel-ask" aria-labelledby="cel-ask-h" className="section scroll-mt-20 on-dark bg-forest-950 text-ivory-50">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="cel-ask-h" className="display text-display-md">Start the <em className="text-ochre-200">conversation</em></h2>
            <p className="mt-4 max-w-[44ch] text-ivory-50/75">Tell us the occasion, the date and who’s coming. We reply by email, usually within two working days, and introduce a partner who suits it.</p>
            <div className="mt-6"><ButtonLink href="/plan?journey=celebration" variant="outline-light" arrow>Use the full planner</ButtonLink></div>
          </div>
          <div className="lg:col-span-6 lg:col-start-7"><InterestForm kind="enquiry" topic="celebration-enquiry" cta="Send" tone="dark" withName withMessage messageLabel="The occasion, the date and who’s coming" /></div>
        </div>
      </section>
    </>
  );
}
