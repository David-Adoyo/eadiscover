'use client';
import { useRouter } from 'next/navigation';
import { track } from '@/lib/track';
import { createPortal } from 'react-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { search, type SearchItem } from '@/lib/fuzzy';

let cache: Promise<SearchItem[]> | null = null;
export const loadIndex = () => (cache ??= fetch('/api/search-index').then((r) => r.json()).then((d: { items: SearchItem[] }) => d.items).catch(() => { cache = null; return []; }));

const order: SearchItem['kind'][] = ['Country', 'Place', 'Journey', 'Experience', 'Trip', 'Page'];
const groupName: Record<SearchItem['kind'], string> = { Country: 'Countries', Place: 'Places', Journey: 'Journeys', Experience: 'Experiences', Trip: 'Trips', Page: 'Pages' };

/** Search over the whole site, instantly, as you type. Typos and missing accents are forgiven. */
export function SearchOverlay({ open, initial, onClose }: { open: boolean; initial: string; onClose: () => void }) {
  const router = useRouter();
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [q, setQ] = useState(initial);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => { loadIndex().then(setItems); }, []);
  useEffect(() => {
    if (!open) return;
    setQ(initial); setSel(0);
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => input.current?.focus());
    return () => { document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [open, initial]);

  const results = useMemo(() => {
    if (!items) return [];
    if (!q.trim()) return items.filter((i) => i.kind === 'Country' || i.kind === 'Journey');
    return search(items, q, 30);
  }, [items, q]);
  const grouped = useMemo(() => {
    // While typing, groups follow the best match (results arrive ranked); when empty, the fixed order.
    const kinds = q.trim() ? [...new Set(results.map((r) => r.kind))] : order;
    return kinds.map((k) => ({ k, rows: results.filter((r) => r.kind === k) })).filter((g) => g.rows.length);
  }, [results, q]);
  const flat = grouped.flatMap((g) => g.rows);

  useEffect(() => { setSel(0); }, [q]);
  useEffect(() => { list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const go = (href: string) => { track('search_result_opened', { query_length: q.trim().length, section: href.split('/')[1] ?? '' }); onClose(); router.push(href); };
  const all = () => go(`/search?where=${encodeURIComponent(q.trim())}`);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); const r = flat[sel]; if (r) go(r.href); else if (q.trim()) all(); }
    else if (e.key === 'Tab' && panel.current) {
      const f = [...panel.current.querySelectorAll<HTMLElement>('input, button, a[href]')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }
  };

  if (!open) return null;
  let i = -1;
  return createPortal(
    <div className="fixed inset-0 z-[85]" onKeyDown={onKey}>
      <div className="absolute inset-0 animate-[fade_var(--duration-base)_ease-out_both] bg-black/65 backdrop-blur-sm" onClick={onClose} />
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Search" className="absolute inset-x-0 top-0 flex max-h-[100dvh] flex-col bg-paper shadow-[0_30px_80px_-20px_rgba(15,30,27,0.5)] animate-[drop_var(--duration-slow)_var(--ease-out-premium)_both] sm:inset-x-auto sm:left-1/2 sm:top-[8vh] sm:max-h-[80vh] sm:w-[min(44rem,calc(100%-2rem))] sm:-translate-x-1/2 sm:rounded-[var(--radius-panel)]">
        <div className="flex items-center gap-3 border-b border-forest-900/10 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-0">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-stone-600" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" /></svg>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search places, trips, experiences…"
            aria-label="Search the site"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={flat[sel] ? `sr-${sel}` : undefined}
            className="min-h-16 flex-1 bg-transparent text-[1.125rem] text-forest-900 outline-none placeholder:text-stone-600 [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={onClose} className="press min-h-11 rounded-full px-3 text-[0.875rem] font-medium text-forest-900 hover:bg-forest-900/[0.06]">Close</button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-2 pb-3">
          {!items && <p className="px-4 py-6 text-stone-600" role="status">Loading…</p>}
          {items && q.trim() && !flat.length && (
            <div className="px-4 py-8" role="status">
              <p className="text-forest-900">Nothing matches “{q.trim()}” yet.</p>
              <p className="mt-1 text-[0.9375rem] text-stone-600">Try a country, a park or an experience, or <button type="button" onClick={() => go('/plan')} className="link-underline font-medium text-forest-900">tell us what you’re after</button>.</p>
            </div>
          )}
          <ul ref={list} id="search-results" role="listbox" aria-label="Results">
            {grouped.map((g) => (
              <li key={g.k} role="presentation">
                <p className="px-4 pb-1 pt-4 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-ochre-700">{!q.trim() && g.k === 'Country' ? 'Where to' : !q.trim() && g.k === 'Journey' ? 'Popular journeys' : groupName[g.k]}</p>
                <ul role="presentation">
                  {g.rows.map((r) => {
                    i += 1;
                    const n = i;
                    const on = n === sel;
                    return (
                      <li key={r.href + r.label} id={`sr-${n}`} data-i={n} role="option" aria-selected={on} onMouseMove={() => setSel(n)} onClick={() => go(r.href)}
                        className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2 transition-colors duration-[var(--duration-fast)] ${on ? 'bg-sand-100' : ''}`}>
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[8px] bg-sand-200">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {r.thumb ? <img src={`/_next/image?url=${encodeURIComponent(r.thumb)}&w=96&q=70`} alt="" width={44} height={44} loading="lazy" className="h-full w-full object-cover" /> : <span aria-hidden className="grid h-full w-full place-items-center text-forest-900"><svg viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[1rem] font-medium text-forest-900">{r.label}</span>
                          <span className="block truncate text-[0.8125rem] text-stone-600">{r.sub}</span>
                        </span>
                        <span className={`hidden text-[0.75rem] text-stone-600 sm:block ${on ? '' : 'invisible'}`} aria-hidden>Enter ↵</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          {q.trim() && flat.length > 0 && (
            <button type="button" onClick={all} className="press mx-2 mt-2 flex min-h-12 w-[calc(100%-1rem)] items-center justify-center rounded-full border border-forest-900/15 text-[0.9375rem] font-medium text-forest-900 hover:bg-forest-900/[0.04]">See all results for “{q.trim()}”</button>
          )}
        </div>
        <p className="hidden border-t border-forest-900/10 px-5 py-2.5 text-[0.75rem] text-stone-600 sm:block">↑ ↓ to move · Enter to open · Esc to close · Open search any time with / or Ctrl K</p>
      </div>
    </div>,
    document.body,
  );
}
