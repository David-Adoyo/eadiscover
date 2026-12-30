/**
 * One source of truth for what works today, what runs in test mode and what is planned.
 * About, Trust, Partners and the FAQs read from here, so they can never disagree.
 * Update this file, not the pages, when something goes live.
 */
import { companyReady } from '@/config/site';
import { paymentsLiveStatic } from '@/lib/payments/flag';

export type FeatureState = 'live' | 'test' | 'planned';
export type Feature = { name: string; state: FeatureState; note: string };

export function platformStatus(): Feature[] {
  const pay = paymentsLiveStatic();
  return [
    { name: 'Destination guides and seasons', state: 'live', note: 'All five destinations, each rule linked to its official source with the date we checked it.' },
    { name: 'Search and trip discovery', state: 'live', note: 'Search, filters by country, place, type, length, budget and private or group.' },
    { name: 'Journey planning by enquiry', state: 'live', note: 'A person on our team reads every request and replies by email, with a reference you can follow in your account.' },
    { name: 'Partner applications and verification', state: 'live', note: 'Eight checks, each reviewed by a person, before a partner can publish.' },
    { name: 'Messages between travellers and partners', state: 'live', note: 'On the site only. Contact details and payment details are blocked.' },
    { name: 'Accounts for travellers and partners', state: 'live', note: 'Sign in with an email link or a password.' },
    { name: 'Online payment and instant booking', state: pay ? 'live' : 'test', note: pay ? 'Pay securely on the site. Your booking is confirmed when payment is received.' : 'Built and tested, but no real card is charged until our payment provider and company details are in place. Every trip starts as an enquiry.' },
    { name: 'Refunds and partner settlements', state: pay ? 'live' : 'test', note: 'Calculated and recorded for every booking; real money moves only once online payment is live.' },
    { name: 'Verified traveller reviews', state: 'live', note: 'Only from completed bookings, checked by our team. None yet, because no trips have been completed.' },
    { name: 'Verified partners’ trips', state: 'planned', note: 'Our first partners are going through verification. Trips appear as soon as each partner is approved.' },
    { name: 'Stories and local experts', state: 'planned', note: 'Written with our partners once they are verified.' },
    ...(companyReady() ? [] : [{ name: 'Operating company details', state: 'planned' as const, note: 'Being finalised. They will be published here, on the Contact page and in our terms before payments open.' }]),
  ];
}

export const STATE_LABEL: Record<FeatureState, string> = { live: 'Working now', test: 'In test mode', planned: 'Coming next' };
