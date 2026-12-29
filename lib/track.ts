'use client';
/**
 * Custom analytics events (masterplan v2, section 22). Uses Vercel Web Analytics' own queue, so no extra
 * package and no cookies. Never send personal data: names of things only, never emails, names or messages.
 */
type Va = (cmd: 'event', payload: { name: string; data?: Record<string, string | number | boolean> }) => void;
export function track(name: string, data?: Record<string, string | number | boolean>) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { va?: Va; vaq?: unknown[] };
  if (!w.va) { w.vaq = w.vaq ?? []; w.va = (...a: Parameters<Va>) => { w.vaq!.push(a); }; }
  try { w.va('event', { name, ...(data ? { data } : {}) }); } catch {}
}
