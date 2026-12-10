'use client';
import { useSyncExternalStore } from 'react';

/** Signed-out saves live in localStorage (Stage 4 syncs them to the account). */
const KEY = 'ead:saved:v1';
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { cache = []; }
  return cache!;
}
function write(next: string[]) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l());
}
const EMPTY: string[] = [];
export function useSaved() {
  const list = useSyncExternalStore(
    (cb) => { listeners.add(cb); const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } }; window.addEventListener('storage', onStorage); return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); }; },
    read,
    () => EMPTY,
  );
  return {
    list,
    has: (id: string) => list.includes(id),
    toggle: (id: string) => { const cur = read(); const on = !cur.includes(id); write(on ? [...cur, id] : cur.filter((x) => x !== id)); return on; },
  };
}
