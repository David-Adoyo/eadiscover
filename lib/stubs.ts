import type { ImageId } from './images.generated';
import { categories, categoryBySlug, listings, marketBySlug, markets, stories } from './data';

export type Stub = {
  title: string; eyebrow: string; intro: string; image: ImageId; imagePosition?: string;
  coming: string[]; form: { topic: string; cta: string; withName?: boolean; withMessage?: boolean; kind?: 'interest' | 'enquiry' };
  extra?: 'markets' | 'categories' | 'listings' | 'promises'; sampleNote?: boolean; listingCategory?: string; market?: string; stage: number;
};

const S = (s: Partial<Stub> & Pick<Stub, 'title' | 'intro' | 'image'>): Stub => ({
  eyebrow: 'Opening soon', coming: [], form: { topic: s.title, cta: 'Tell me when it opens' }, stage: 3, ...s,
});

const fixed: Record<string, Stub> = {
  destinations: S({ title: 'Explore *East Africa*', eyebrow: 'Destinations', intro: 'Four countries and one island world. Full country guides open next; for now, start with the place that pulls at you.', image: 'kenya', extra: 'markets', coming: ['In-depth country guides', 'Parks, coasts and cities with local insight', 'Maps drawn in our own style'] }),
  experiences: S({ title: 'All *experiences*', eyebrow: 'Experiences', intro: 'Choose by feeling — wild, high, slow, celebratory. Full listings arrive as local partners are verified.', image: 'safari', extra: 'categories' }),
  journeys: S({ title: 'Curated *journeys*', intro: 'Multi-day routes across borders, designed with guides who know every handover. Our first journeys are being written now.', image: 'mountains', coming: ['Itineraries across two or more countries', 'Indicative durations, clearly marked as estimates', 'Tailor any journey with an expert'] }),
  plan: S({ title: 'Plan *your journey*', eyebrow: 'Plan Your Journey', intro: 'Tell us where you’re drawn to and when. A real person reads every message — the Journey Composer that lets you build routes yourself comes next.', image: 'heroGolden', form: { topic: 'plan-enquiry', cta: 'Send my ideas', withName: true, withMessage: true, kind: 'enquiry' }, coming: ['Drag-and-drop route builder', 'A map in our own style', 'Send your draft straight to a local expert'] }),
  seasons: S({ title: 'Where to be, *when*', eyebrow: 'Seasons', intro: 'A month-by-month guide to the region’s best moments, with sources for every claim.', image: 'storyMigration', coming: ['Every month, across all five markets', 'Sources cited for each recommendation', 'Links to experiences at their best'] }),
  stories: S({ title: 'Stories from *the region*', eyebrow: 'Stories', intro: 'Field guides, essays and journeys. Our first pieces are in editorial review.', image: 'storySlow', extra: undefined, coming: ['Month-by-month field guides', 'Essays from local experts', 'Practical planning advice'] }),
  experts: S({ title: 'Local *experts*', intro: 'Guides, trackers, skippers and hosts — each with a verified profile. We’re onboarding the first partners now, and no profile appears until it’s real.', image: 'xpRwenzori', coming: ['Portrait-led profiles, with consent', 'Precise verification status', 'Message an expert directly'] }),
  celebrations: S({ title: 'Celebrate *differently*', eyebrow: 'Celebrations', intro: 'Honeymoons, weddings, anniversaries, milestone birthdays, retreats. Tell us the occasion and we’ll shape it with local hosts.', image: 'celebrations', form: { topic: 'celebration-enquiry', cta: 'Start the conversation', withName: true, withMessage: true, kind: 'enquiry' } }),
  partners: S({ title: 'Become a *partner*', eyebrow: 'For guides, lodges and operators', intro: 'We’re inviting a first group of independent guides, lodges and operators across the region. Register your interest and we’ll send the partner terms and the verification steps.', image: 'zebras', form: { topic: 'partner-interest', cta: 'Register interest', withName: true, withMessage: true }, coming: ['Verified, editorial profiles', 'Written commission and payout terms before you list', 'Your prices, availability and policies'] }),
  trust: S({ title: 'Travel with *confidence*', eyebrow: 'Trust', intro: 'What we promise today, in plain language — and what isn’t live yet.', image: 'tanzania', extra: 'promises', form: { topic: 'trust-questions', cta: 'Ask us a question', withMessage: true } }),
  'responsible-travel': S({ title: 'Responsible *travel*', eyebrow: 'Our approach', intro: 'More of what you spend should stay where you travel. Our measurable commitments are being agreed with our first partners and will be published here when ready.', image: 'storyHighlands', coming: ['Commitments we can measure and report on', 'Ethical wildlife standards for every listing', 'How we choose and support local partners'] }),
  about: S({ title: 'About *us*', eyebrow: 'About', intro: 'East Africa Discover connects travellers with verified local experts across Kenya, Tanzania, Zanzibar, Uganda and Rwanda.', image: 'adventure' }),
  contact: S({ title: '*Contact* us', eyebrow: 'Contact', intro: 'Our contact details will be published shortly. In the meantime, send a message and we’ll reply by email.', image: 'wellness', form: { topic: 'contact', cta: 'Send message', withName: true, withMessage: true, kind: 'enquiry' } }),
  faqs: S({ title: 'Questions, *answered*', eyebrow: 'FAQs', intro: 'Answers about booking, payments, safety and partners will appear here once those services are live. Until then, ask us directly.', image: 'beaches', form: { topic: 'faq-question', cta: 'Ask a question', withMessage: true } }),
  moments: S({ title: 'Moments from *our travellers*', eyebrow: 'Moments', intro: 'Moments come only from travellers who have booked through East Africa Discover, approved by our editors with the traveller’s consent. The first will appear after the first trips.', image: 'storySlow', coming: ['Photos and words from verified travellers', 'Every moment reviewed by a person', 'Withdraw yours at any time'] }),
  account: S({ title: 'Your *account*', eyebrow: 'Account', intro: 'Sign-in, saved collections across devices and trip management are coming. Your saves are kept on this device until then.', image: 'xpDhow', stage: 4 }),
};

/** Markets with their own full page; the catch-all must not generate them. */
const dedicated = new Set(['kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda']);

export function resolveStub(seg: string[]): Stub | null {
  const key = seg.join('/');
  if (fixed[key]) return fixed[key]!;
  const [a, b, c] = seg;
  if (a === 'destinations' && b) {
    const m = marketBySlug(b);
    if (!m) return null;
    if (dedicated.has(m.slug)) return null;
    if (!c) return S({ title: m.kind === 'country' ? `*${m.name}*` : `*Zanzibar*, Tanzania`, eyebrow: m.kind === 'country' ? 'Country guide' : 'Featured destination · Tanzania', intro: m.line, image: m.image, market: m.slug, coming: m.topDestinations.map((d) => d.name), form: { topic: `market:${m.slug}`, cta: `Send me the ${m.name} guide` } });
    const d = m.topDestinations.find((x) => x.slug === c);
    if (!d || seg.length > 3) return null;
    return S({ title: `*${d.name}*`, eyebrow: m.label, intro: `Our full guide to ${d.name} is being written with local experts. Leave your email and we’ll send it when it’s published.`, image: d.image ?? m.image, market: m.slug, form: { topic: `destination:${m.slug}/${d.slug}`, cta: 'Send me the guide' } });
  }
  if (a === 'experiences' && b) {
    const cat = categoryBySlug(b);
    if (!cat) return null;
    if (!c) return S({ title: `*${cat.name}*`, eyebrow: 'Experiences', intro: `${cat.line}. Listings from verified partners are on their way; these samples show how they’ll appear.`, image: cat.image, extra: 'listings', listingCategory: cat.slug, form: { topic: `category:${cat.slug}`, cta: 'Tell me when listings open' } });
    const l = listings.find((x) => x.id === c && x.category === b);
    if (!l || seg.length > 3) return null;
    return S({ title: l.title, eyebrow: `Sample listing · ${l.place}`, intro: 'This is a sample that shows how a real experience will be presented. It isn’t bookable, and no partner is attached yet. Tell us you’re interested and we’ll match you with a verified local expert when one is available.', image: l.image, sampleNote: true, form: { topic: `sample:${l.id}`, cta: 'I’m interested', withName: true, withMessage: true, kind: 'enquiry' } });
  }
  if (a === 'stories' && b && !c) {
    const s = stories.find((x) => x.slug === b);
    if (!s) return null;
    return S({ title: s.title, eyebrow: `${s.kicker} · Draft in review`, intro: s.dek, image: s.image, form: { topic: `story:${s.slug}`, cta: 'Email me when it’s published' } });
  }
  if (a === 'legal' && b && !c) {
    const names: Record<string, string> = { terms: 'Terms of use', privacy: 'Privacy policy', cookies: 'Cookie policy', cancellation: 'Cancellation & refunds', 'partner-terms': 'Partner terms' };
    if (!names[b]) return null;
    return S({ title: names[b]!, eyebrow: 'Legal', intro: 'This policy is being prepared with legal advisers and will be published before any booking or account features go live.', image: 'wellness', form: { topic: `legal:${b}`, cta: 'Notify me when published' } });
  }
  return null;
}

export function allStubPaths(): string[][] {
  const out: string[][] = Object.keys(fixed).map((k) => k.split('/'));
  markets.forEach((m) => { if (dedicated.has(m.slug)) return; out.push(['destinations', m.slug]); m.topDestinations.forEach((d) => out.push(['destinations', m.slug, d.slug])); });
  categories.forEach((c) => out.push(['experiences', c.slug]));
  listings.forEach((l) => out.push(['experiences', l.category, l.id]));
  stories.forEach((s) => out.push(['stories', s.slug]));
  ['terms', 'privacy', 'cookies', 'cancellation', 'partner-terms'].forEach((d) => out.push(['legal', d]));
  return out;
}
