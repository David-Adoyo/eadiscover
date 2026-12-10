'use client';
import { useSyncExternalStore } from 'react';

/** Saves live in localStorage; when signed in they are also stored on the account (see SavesSync). */
import { setSave } from '@/app/account/saves-actions';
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
let signedIn = false;
/** Called by SavesSync once the server has merged this device's saves with the account's. */
export function adoptServerSaves(list: string[]) { signedIn = true; write(list); }
export function useSaved() {
  const list = useSyncExternalStore(
    (cb) => { listeners.add(cb); const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } }; window.addEventListener('storage', onStorage); return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); }; },
    read,
    () => EMPTY,
  );
  return {
    list,
    has: (id: string) => list.includes(id),
    toggle: (id: string) => { const cur = read(); const on = !cur.includes(id); write(on ? [...cur, id] : cur.filter((x) => x !== id)); if (signedIn) void setSave(id, on).catch(() => {}); return on; },
  };
}
