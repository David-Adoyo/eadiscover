'use client';
/** Polite live region for saves, search results and form outcomes. */
export function announce(msg: string) {
  const el = document.getElementById('sr-announcer');
  if (!el) return;
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; });
}
export const Announcer = () => <div id="sr-announcer" role="status" aria-live="polite" className="sr-only" />;
