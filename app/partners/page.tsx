import type { Metadata } from 'next';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Become a partner', description: 'Independent guides, lodges and operators across Kenya, Tanzania, Zanzibar, Uganda and Rwanda: apply to list with East Africa Discover.', alternates: { canonical: '/partners' } };

const steps = [
  ['Apply', 'Tell us who you are and what you offer. It takes about ten minutes.'],
  ['Get verified', 'Upload your licence, registration and insurance. Our team checks each one and may arrange a call.'],
  ['List and get booked', 'Publish trips with your own prices, dates and policies. Travellers enquire, and once online payment opens they book and pay on the platform.'],
];
const promises = [
  ['Commission only on your services', 'Park fees, permits and government taxes pass straight to you, with no commission.'],
  ['Your rate, fixed per booking', 'The rate in force when a traveller books is the one that applies, even if rates change later.'],
  ['Clear statements', 'Every booking shows the full split: what the traveller paid, the fees, the commission and what you receive.'],
  ['Fair ranking', 'Commission never affects where you appear in search. Paid placements are always labelled.'],
];

export default function PartnersPage() {
  return (
    <div className="pt-[var(--header-h)]">
      <section className="wrap grid gap-8 pb-16 pt-[clamp(1.5rem,5svh,3rem)] lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-[0.9375rem] font-medium text-ochre-700">For guides, lodges and operators</p>
          <h1 className="display mt-3 text-display-lg text-forest-900">Become a <em className="text-ochre-700">partner</em></h1>
          <p className="mt-5 max-w-xl text-[1.1875rem] leading-relaxed text-charcoal-900">We work with independent guides, lodges, hosts and operators in Kenya, Tanzania, Zanzibar, Uganda and Rwanda. Every partner is verified before travellers can book them.</p>
          <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/partners/apply" arrow>Apply now</ButtonLink><ButtonLink href="/contact" variant="sand">Ask a question</ButtonLink></div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)]"><Photo id="zebras" sizes="(min-width: 1024px) 50vw, 94vw" priority /></div>
      </section>
      <section aria-labelledby="how" className="wrap pb-16">
        <h2 id="how" className="display text-display-sm text-forest-900">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">{steps.map(([t, b], i) => (
          <li key={t} className="rounded-[var(--radius-panel)] bg-sand-100 p-7"><span className="text-[0.8125rem] font-semibold text-ochre-700">Step {i + 1}</span><h3 className="mt-2 text-[1.375rem] font-semibold text-forest-900">{t}</h3><p className="mt-2 text-charcoal-900">{b}</p></li>
        ))}</ol>
      </section>
      <section aria-labelledby="fair" className="on-dark bg-forest-900 py-16 text-ivory-50">
        <div className="wrap">
          <h2 id="fair" className="display text-display-sm">Terms you can see</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">{promises.map(([t, b]) => <li key={t} className="border-t border-ivory-50/20 pt-5"><h3 className="text-[1.125rem] font-semibold">{t}</h3><p className="mt-2 text-ivory-50/80">{b}</p></li>)}</ul>
          <p className="mt-10 max-w-2xl text-[0.9375rem] text-ivory-50/80">Your commission rate is shown in the partner portal as soon as you apply. Read the full <a href="/legal/partner-terms" className="link-underline">partner terms</a> before you apply. A lawyer will review them, with your individual agreement, before online payment opens.</p>
        </div>
      </section>
    </div>
  );
}
