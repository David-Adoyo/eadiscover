/** Forgiving search: accents and punctuation ignored, word-prefix matches, and one or two typos allowed. */
export type SearchItem = { kind: 'Country' | 'Place' | 'Experience' | 'Journey' | 'Trip' | 'Page'; label: string; sub: string; href: string; thumb?: string; keywords?: string; boost?: number };

export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** Damerau–Levenshtein distance, stopping early once it passes `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length]![b.length]!;
}

const allowed = (len: number) => (len >= 7 ? 2 : len >= 4 ? 1 : 0);

/** Score one query word against a list of words: 3 exact/prefix, 2 typo, 1 inside a word, 0 none. */
function wordScore(q: string, words: string[]): number {
  let best = 0;
  for (const w of words) {
    if (w.startsWith(q)) return 3;
    const t = allowed(q.length);
    if (t && (editDistance(q, w, t) <= t || (w.length > q.length && editDistance(q, w.slice(0, q.length), t) <= t))) best = Math.max(best, 2);
    else if (q.length >= 3 && w.includes(q)) best = Math.max(best, 1);
  }
  return best;
}

export function search(items: SearchItem[], query: string, limit = 24): SearchItem[] {
  const q = norm(query);
  if (!q) return [];
  const qWords = q.split(' ');
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const label = norm(item.label);
    const labelWords = label.split(' ');
    const extraWords = norm(`${item.sub} ${item.keywords ?? ''}`).split(' ');
    let score = 0;
    let ok = true;
    for (const w of qWords) {
      const inLabel = wordScore(w, labelWords);
      const inExtra = inLabel ? 0 : wordScore(w, extraWords);
      if (!inLabel && !inExtra) { ok = false; break; }
      score += inLabel ? inLabel * 10 : inExtra * 3;
    }
    if (!ok) continue;
    if (label === q) score += 40;
    else if (label.startsWith(q)) score += 20;
    score += item.boost ?? 0;
    scored.push({ item, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label)).slice(0, limit).map((s) => s.item);
}
