'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { SEARCH_EVENT } from '@/lib/searchOpen';

const SearchOverlay = dynamic(() => import('./SearchOverlay').then((m) => m.SearchOverlay), { ssr: false });

/** Listens for the search shortcut (Ctrl/⌘ K or "/") and the header button, and loads the overlay on first use. */
export function SearchLauncher() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [initial, setInitial] = useState('');
  useEffect(() => {
    const show = (q = '') => { setInitial(q); setUsed(true); setOpen(true); };
    const onEvent = (e: Event) => show((e as CustomEvent<{ q?: string }>).detail?.q ?? '');
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); show(); }
      else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); show(); }
    };
    window.addEventListener(SEARCH_EVENT, onEvent);
    document.addEventListener('keydown', onKey);
    return () => { window.removeEventListener(SEARCH_EVENT, onEvent); document.removeEventListener('keydown', onKey); };
  }, []);
  return used ? <SearchOverlay open={open} initial={initial} onClose={() => setOpen(false)} /> : null;
}
