import { categories, listings, markets } from './data';

export type Suggestion = { label: string; sub: string; href: string; value: string; kind: 'market' | 'destination' | 'experience' };

export const suggestions: Suggestion[] = [
  ...markets.map((m) => ({ label: m.name, sub: m.kind === 'country' ? 'Country' : 'Tanzania · Featured', href: m.href, value: m.label, kind: 'market' as const })),
  ...markets.flatMap((m) => m.topDestinations.map((d) => ({ label: d.name, sub: m.label, href: `${m.href}/${d.slug}`, value: d.name, kind: 'destination' as const }))),
  ...categories.map((c) => ({ label: c.name, sub: 'Experience', href: `/experiences/${c.slug}`, value: c.name, kind: 'experience' as const })),
];

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function suggest(q: string, n = 7) {
  const t = norm(q.trim());
  if (!t) return suggestions.filter((s) => s.kind === 'market');
  return suggestions
    .map((s) => ({ s, i: norm(s.label).indexOf(t), j: norm(s.sub).indexOf(t) }))
    .filter((x) => x.i >= 0 || x.j >= 0)
    .sort((a, b) => (a.i < 0 ? 99 : a.i) - (b.i < 0 ? 99 : b.i))
    .slice(0, n)
    .map((x) => x.s);
}

export function searchAll(q: string) {
  const t = norm(q.trim());
  const match = (...f: string[]) => !t || f.some((x) => norm(x).includes(t));
  return {
    places: suggestions.filter((s) => s.kind !== 'experience' && match(s.label, s.sub)),
    categories: categories.filter((c) => match(c.name, c.line)),
    listings: listings.filter((l) => match(l.title, l.place, l.category)),
  };
}
