'use client';
import { useSyncExternalStore } from 'react';
import { site, type Currency } from '@/config/site';
import type { Rates } from './fx';

/** Visitor's display currency and the page's reference rates, shared by every price on the page. */
let rates: Rates | null = null;
let cur: Currency = 'USD';
let loaded = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const KEY = 'ead:currency';

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  const v = localStorage.getItem(KEY) as Currency | null;
  if (v && site.currencies.includes(v)) cur = v;
  window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && site.currencies.includes(e.newValue as Currency)) { cur = e.newValue as Currency; emit(); } });
}
export function setRates(r: Rates | null) { if (r && (!rates || r.updated !== rates.updated)) { rates = r; emit(); } }
export function setCurrency(c: Currency) { load(); cur = c; localStorage.setItem(KEY, c); emit(); }

const subscribe = (f: () => void) => { load(); subs.add(f); return () => subs.delete(f); };
let snap: { cur: Currency; rates: Rates | null } = { cur, rates };
const get = () => { load(); if (snap.cur !== cur || snap.rates !== rates) snap = { cur, rates }; return snap; };
const server: { cur: Currency; rates: Rates | null } = { cur: "USD", rates: null };
export const useFx = () => useSyncExternalStore(subscribe, get, () => server);

export { convert, approx } from './fxMath';
