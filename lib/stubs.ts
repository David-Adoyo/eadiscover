import type { ImageId } from './images.generated';
import { categoryBySlug, listings, marketBySlug, markets } from './data';

export type Stub = {
  title: string; eyebrow: string; intro: string; image: ImageId; imagePosition?: string;
  coming: string[]; form: { topic: string; cta: string; withName?: boolean; withMessage?: boolean; kind?: 'interest' | 'enquiry' };
  extra?: 'markets' | 'categories' | 'listings' | 'promises'; sampleNote?: boolean; listingCategory?: string; market?: string; stage: number;
};

const S = (s: Partial<Stub> & Pick<Stub, 'title' | 'intro' | 'image'>): Stub => ({
  eyebrow: 'Opening soon', coming: [], form: { topic: s.title, cta: 'Tell me when it opens' }, stage: 3, ...s,
});

const fixed: Record<string, Stub> = {
  journeys: S({ title: 'Curated *journeys*', intro: 'Multi-day routes across borders, designed with guides who know every handover. Our first journeys are being written now.', image: 'mountains', coming: ['Itineraries across two or more countries', 'Indicative durations, clearly marked as estimates', 'Tailor any journey with an expert'] }),
  celebrations: S({ title: 'Celebrate *differently*', eyebrow: 'Celebrations', intro: 'Honeymoons, weddings, anniversaries, milestone birthdays, retreats. Tell us the occasion and we’ll shape it with local hosts.', image: 'celebrations', form: { topic: 'celebration-enquiry', cta: 'Start the conversation', withName: true, withMessage: true, kind: 'enquiry' } }),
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
    if (!c) return null;
    const l = listings.find((x) => x.id === c && x.category === b);
    if (!l || seg.length > 3) return null;
    return S({ title: l.title, eyebrow: `Sample listing · ${l.place}`, intro: 'This is a sample that shows how a real experience will be presented. It isn’t bookable, and no partner is attached yet. Tell us you’re interested and we’ll match you with a verified local expert when one is available.', image: l.image, sampleNote: true, form: { topic: `sample:${l.id}`, cta: 'I’m interested', withName: true, withMessage: true, kind: 'enquiry' } });
  }
  return null;
}

export function allStubPaths(): string[][] {
  const out: string[][] = Object.keys(fixed).map((k) => k.split('/'));
  markets.forEach((m) => { if (dedicated.has(m.slug)) return; out.push(['destinations', m.slug]); m.topDestinations.forEach((d) => out.push(['destinations', m.slug, d.slug])); });
  return out;
}
