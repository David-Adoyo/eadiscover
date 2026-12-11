/**
 * FAQ and Trust copy. Every answer describes how the site actually works today
 * (see lib/commerce, lib/partner, lib/fx). Owner policies still to be written are named as such.
 */
export type QA = { q: string; a: string; link?: { href: string; label: string } };
export type QAGroup = { id: string; title: string; items: QA[] };

export const faqGroups: QAGroup[] = [
  {
    id: 'planning', title: 'Planning',
    items: [
      { q: 'How does planning a trip work?', a: 'Tell us where, when and how you like to travel in four short steps. A person reads every request and replies by email. You can also browse trips from verified partners and enquire about one directly.', link: { href: '/plan', label: 'Plan a journey' } },
      { q: 'Which countries do you cover?', a: 'Kenya, Tanzania, Zanzibar (part of Tanzania), Uganda and Rwanda. Each has a full guide with places, seasons and the entry rules you need before you go.', link: { href: '/destinations', label: 'See all destinations' } },
      { q: 'When is the best time to go?', a: 'It depends on what you want to see. Our seasons page shows what each country is like month by month. Seasons shift from year to year, so treat any month as a likelihood, not a guarantee.', link: { href: '/seasons', label: 'Explore the seasons' } },
      { q: 'Do I need an account?', a: 'No. You can browse, plan and enquire without one. Signing in with an email link lets you keep saved places across devices and see your bookings in one place.' },
    ],
  },
  {
    id: 'booking', title: 'Booking and payments',
    items: [
      { q: 'Can I book and pay online today?', a: 'Not yet. The booking system is built, but payments run in test mode until our payment provider is connected, and no real card is charged. Until then every trip starts as an enquiry with a person.' },
      { q: 'How will booking work once it’s live?', a: 'Some trips can be booked instantly: your place is held for 30 minutes while you pay. Others are by request: the partner has 48 hours to accept, and once they do, your place is held for 48 hours while you pay.' },
      { q: 'Which currency will I pay in?', a: 'In the currency the partner sets for the trip. You can choose to see an approximate conversion into US dollars, pounds, euros or East African shillings and francs. Conversions are a guide only, use rates refreshed about twice a day, and are rounded for easy reading.' },
      { q: 'Are there hidden fees?', a: 'No. The price on a trip is the price you pay. Where park fees or permits apply, partners can list them separately so you see exactly what they are. Our commission comes out of the partner’s share; it is never added on top of your price.' },
      { q: 'What happens if I need to cancel?', a: 'Each trip shows the partner’s own cancellation policy before you book. Refunds go back to the payment method you used. If a payment ever arrives after your hold has expired, it is refunded in full automatically.' },
    ],
  },
  {
    id: 'partners', title: 'Partners and reviews',
    items: [
      { q: 'What does “verified” mean?', a: 'A person on our team has checked the partner’s documents: identity, business registration, tourism licence, liability insurance, payout bank details and two references, plus guide certification for independent guides. We may also hold a site visit or video call. The date of verification is shown on every trip.', link: { href: '/trust#verified', label: 'How we verify partners' } },
      { q: 'Are the reviews real?', a: 'There are no reviews yet. When they come, they will only be from travellers with a completed booking. We never publish invented reviews, ratings or traveller numbers.' },
      { q: 'Does commission affect which trips I see first?', a: 'No. Commission never changes where a trip appears in search. If we ever offer paid placement, it will always be labelled.' },
      { q: 'I run a safari company. Can I join?', a: 'Yes. Apply through the partner page, upload your documents privately, and our team reviews them. Only verified partners can publish trips.', link: { href: '/partners', label: 'Become a partner' } },
    ],
  },
  {
    id: 'safety', title: 'Safety and your data',
    items: [
      { q: 'Is it safe to travel?', a: 'Each country guide has a “Before you go” section linking to official entry, health and travel advice, with the date we last checked it. Rules change, so always check the latest official advice before you travel.', link: { href: '/destinations/kenya#before', label: 'See the Kenya guide' } },
      { q: 'What do you do with my details?', a: 'We use them to answer your request and run your booking. Partners see only the details they need for your trip. Partner documents are stored privately and only our verification team can open them. Location data is removed from photos uploaded to the site.' },
      { q: 'Can I get my data deleted?', a: 'Yes. Ask us and we’ll delete your account and the details we hold, apart from records we must keep for completed bookings. Our privacy policy at /legal/privacy explains what we keep and for how long.' },
    ],
  },
];

export const verificationChecks: [string, string][] = [
  ['Identity', 'A government ID for the person responsible for the business.'],
  ['Business registration', 'Proof the company is registered in the country it operates in.'],
  ['Tourism licence', 'A current licence from the national tourism regulator.'],
  ['Liability insurance', 'Cover that is current for the trips being sold.'],
  ['Guide certification', 'For independent guides: their professional guiding certificate.'],
  ['Two references', 'People who have worked with the partner, contacted by our team.'],
  ['Site visit or video call', 'Arranged by our team where we need to see the operation for ourselves.'],
  ['Payout bank details', 'So payments reach the business that was verified, and no one else.'],
];
