import { platformStatus, STATE_LABEL } from '@/lib/status';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { InterestForm } from '@/components/forms/InterestForm';
import { Photo } from '@/components/ui/Photo';
import { verificationChecks } from '@/lib/help';

export const metadata: Metadata = { title: 'Travel with confidence', description: 'How East Africa Discover verifies partners, sets prices, handles payments and labels what is real. In plain language, with what isn’t live yet.', alternates: { canonical: '/trust' } };

const pricing: [string, string][] = [
  ['The price you see is the price you pay', 'Our commission comes out of the partner’s share. It is never added on top.'],
  ['Park fees shown separately', 'Where permits or park fees apply, partners can list them on their own line, so you know exactly what they are.'],
  ['Prices by season and group size', 'Trips show a full price table, and the booking total uses the row that matches your dates and group.'],
  ['Conversions are a guide', 'You pay in the partner’s currency. Converted prices are approximate and labelled as such.'],
];
const labels: [string, string][] = [
  ['Samples are always marked', 'Anything shown as an example carries a “Sample” label. Nothing is dressed up as real.'],
  ['No invented numbers', 'No fabricated reviews, ratings or traveller counts. Reviews will only come from completed bookings.'],
  ['Photos credited', 'Every photograph is licensed and credited. Where a trip has no partner photos yet, the image is labelled “Illustrative photo”.'],
  ['Sources and dates', 'Entry, health and safety rules link to the official source, with the date we last checked them.'],
];

function Grid({ items }: { items: [string, string][] }) {
  return (
    <ol className="grid gap-10 sm:grid-cols-2">
      {items.map(([t, d], i) => (
        <li key={t} className="border-t border-forest-900/15 pt-5">
          <span className="text-[0.75rem] font-semibold tracking-[0.14em] text-ochre-700">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-2 text-[1.125rem] font-semibold text-forest-900">{t}</h3>
          <p className="mt-2 text-stone-600">{d}</p>
        </li>
      ))}
    </ol>
  );
}

export default function TrustPage() {
  return (
    <>
      <PageIntro eyebrow="Trust" title={<>Travel with <em>confidence</em></>} lede="What we check, how prices work and what we promise, in plain language. Including what isn’t live yet." />

      <section id="verified" aria-labelledby="ver-h" className="scroll-mt-28 bg-forest-900 py-[clamp(4rem,10vw,8rem)] text-ivory-50 on-dark">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ochre-200">Verification</p>
            <h2 id="ver-h" className="display mt-3 text-display-lg">What <em className="text-ochre-200">verified</em> means</h2>
            <p className="mt-5 max-w-[46ch] text-ivory-50/80">Only verified partners can publish trips. A person on our team reviews each document before a partner is approved, and every trip shows the date its partner was verified. Documents are stored privately and never shown to travellers.</p>
          </div>
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-7">
            {verificationChecks.map(([t, d]) => (
              <li key={t} className="flex gap-4 border-t border-ivory-50/20 pt-5">
                <svg aria-hidden viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0 text-ochre-200" fill="none"><path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-[0.9375rem] text-ivory-50/75">{d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="price-h" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="price-h" className="display text-display-md text-forest-900">How <em className="text-ochre-700">prices</em> work</h2></div>
          <div className="lg:col-span-8"><Grid items={pricing} /></div>
        </div>
      </section>

      <div className="wrap">
        <div className="panel relative aspect-[4/3] overflow-hidden bg-sand-200 md:aspect-[21/9]"><Photo id="tanzania" sizes="100vw" /></div>
      </div>

      <section aria-labelledby="lab-h" className="section">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><h2 id="lab-h" className="display text-display-md text-forest-900">Honest <em className="text-ochre-700">labels</em></h2></div>
          <div className="lg:col-span-8"><Grid items={labels} /></div>
        </div>
      </section>

      <section aria-labelledby="not-h" className="section bg-sand-100">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="not-h" className="display text-display-md text-forest-900">Not live <em className="text-ochre-700">yet</em></h2>
            <ul className="mt-6 space-y-4">{platformStatus().filter((f) => f.state !== 'live').map((f) => <li key={f.name} className="border-t border-forest-900/15 pt-4 text-charcoal-900"><span className="font-semibold text-forest-900">{f.name}</span> <span className="caps ml-1 text-[0.6875rem] tracking-[0.12em] text-ochre-700">{STATE_LABEL[f.state]}</span><br />{f.note}</li>)}
              <li className="border-t border-forest-900/15 pt-4 text-charcoal-900"><span className="font-semibold text-forest-900">Lawyer’s review of our terms and policies</span><br />They are published and describe how the site works today. A lawyer will review them before online payment opens.</li></ul>
            <p className="mt-8 text-stone-600">More answers on the <Link href="/faqs" className="link-underline font-medium text-forest-900">FAQs page</Link>.</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-[1.125rem] font-semibold text-forest-900">Ask us a question</h3>
            <div className="mt-4"><InterestForm kind="enquiry" topic="trust-questions" cta="Ask us a question" withMessage messageLabel="Your question" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
