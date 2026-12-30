import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { InterestForm } from '@/components/forms/InterestForm';
import { site, isPlaceholder } from '@/config/site';
import { CompanyDetails } from '@/components/trust/CompanyDetails';

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Send East Africa Discover a message. A person reads every message and replies by email. Where to go for trip planning, bookings, partner questions and data requests.',
  alternates: { canonical: '/contact' },
};

const routes: { t: string; d: string; href: string; cta: string }[] = [
  { t: 'Planning a trip', d: 'Tell us where, when and how you like to travel, in four short steps.', href: '/plan', cta: 'Plan a journey' },
  { t: 'A booking you have made', d: 'Your bookings, with their references and status, are in your account.', href: '/account', cta: 'Open your account' },
  { t: 'Running safaris or tours', d: 'Apply to list your trips, and see how verification and commission work.', href: '/partners', cta: 'Become a partner' },
  { t: 'Quick answers', d: 'Payments, cancellations, verification and your data, answered in plain language.', href: '/faqs', cta: 'Read the FAQs' },
];

export default function Contact() {
  const { contactEmail: email, whatsappNumber: wa, supportHours: hours, legalName } = site.company;
  const direct = [!isPlaceholder(email), !isPlaceholder(wa)].some(Boolean);
  return (
    <>
      <PageIntro eyebrow="Contact" title={<>Talk to a <em>person</em></>} lede="Send us a message about anything: a trip idea, a booking, a partnership or your data. A person on our team reads every message and replies by email." />

      <section aria-labelledby="form-h" className="pb-[clamp(4rem,10vw,8rem)]">
        <div className="wrap grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 id="form-h" className="text-[1.375rem] font-semibold text-forest-900">Send a message</h2>
            <p className="mt-2 text-stone-600">Include your booking reference if you have one. We reply by email.</p>
            <div className="mt-6 rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8"><InterestForm kind="enquiry" topic="contact" cta="Send message" withName withMessage messageLabel="Your message" /></div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            {direct && (
              <div className="mb-10">
                <h2 className="text-[1.375rem] font-semibold text-forest-900">Reach us directly</h2>
                <ul className="mt-4 space-y-2 text-charcoal-900">
                  {!isPlaceholder(email) && <li><a className="link-underline font-medium text-forest-900" href={`mailto:${email}`}>{email}</a></li>}
                  {!isPlaceholder(wa) && <li><a className="link-underline font-medium text-forest-900" href={`https://wa.me/${wa.replace(/\D/g, '')}`}>WhatsApp {wa}</a></li>}
                  {!isPlaceholder(hours) && <li className="text-stone-600">{hours}</li>}
                </ul>
              </div>
            )}
            <h2 className="text-[1.375rem] font-semibold text-forest-900">Or go straight there</h2>
            <ul className="mt-4">
              {routes.map((r) => (
                <li key={r.t} className="border-t border-forest-900/15 py-5">
                  <h3 className="font-semibold text-forest-900">{r.t}</h3>
                  <p className="mt-1 text-stone-600">{r.d}</p>
                  <Link href={r.href} className="link-underline mt-2 inline-flex min-h-9 items-center text-[0.9375rem] font-medium text-forest-900">{r.cta} →</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="trip-h" className="section on-dark bg-forest-900 text-ivory-50">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ochre-200">During a trip</p>
            <h2 id="trip-h" className="display mt-3 text-display-md">If something goes <em className="text-ochre-200">wrong</em></h2>
          </div>
          <ul className="space-y-6 lg:col-span-7">
            <li className="border-t border-ivory-50/20 pt-5"><h3 className="font-semibold">In an emergency</h3><p className="mt-1 text-ivory-50/80">Call the local emergency services and your partner’s emergency contact first. Every partner must give you a contact that works for the whole of your trip. Your embassy or high commission can also help.</p></li>
            <li className="border-t border-ivory-50/20 pt-5"><h3 className="font-semibold">A problem with the trip</h3><p className="mt-1 text-ivory-50/80">Tell your guide or the partner straight away, so they can put it right while you are there. If it is not resolved, send us a message with your booking reference.</p></li>
            <li className="border-t border-ivory-50/20 pt-5"><h3 className="font-semibold">Something that breaks our rules</h3><p className="mt-1 text-ivory-50/80">Report anything that worries you about wildlife, people or safety. See our <Link href="/legal/house-rules" className="link-underline text-ivory-50">House rules</Link>.</p></li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="data-h" className="section">
        <div className="wrap grid gap-8 lg:grid-cols-12">
          <h2 id="data-h" className="display text-display-sm text-forest-900 lg:col-span-4">Data <em className="text-ochre-700">requests</em></h2>
          <div className="space-y-4 text-charcoal-900 lg:col-span-7 lg:col-start-6">
            <p>To see, correct or delete the data we hold about you, send a message with the form above and say “data request”. We may ask you to confirm it is you, then reply within the time the law allows.</p>
            <p className="text-stone-600">How we use your data: <Link href="/legal/privacy" className="link-underline font-medium text-forest-900">Privacy policy</Link>.{!isPlaceholder(legalName) ? ` East Africa Discover is operated by ${legalName}.` : ''}</p>
          </div>
          <div className="lg:col-span-12"><CompanyDetails /></div>
        </div>
      </section>
    </>
  );
}
