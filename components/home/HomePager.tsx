'use client';
import { useEffect, useState } from 'react';

const pages = [
  { id: 'discover', label: 'Discover' },
  { id: 'landscapes', label: 'Four chapters' },
  { id: 'journeys', label: 'Journeys' },
  { id: 'begin', label: 'Begin' },
];

/** Fixed page indicator for the four homepage pages (desktop). */
export function HomePager() {
  const [active, setActive] = useState('discover');
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    pages.forEach((p) => { const el = document.getElementById(p.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Homepage sections" className="fixed right-2 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
      <ol className="flex flex-col gap-1 rounded-full bg-paper/80 p-1 shadow-[0_8px_30px_-12px_rgba(15,30,27,0.35)] backdrop-blur-md">
        {pages.map((p, i) => {
          const on = p.id === active;
          return (
            <li key={p.id}>
              <a href={`#${p.id}`} aria-current={on ? 'true' : undefined} className="group relative grid h-8 w-8 place-items-center rounded-full text-[0.6875rem] font-semibold tabular-nums text-forest-900">
                <span className={`absolute inset-0 rounded-full transition-colors duration-[var(--duration-base)] ${on ? 'bg-forest-900' : 'group-hover:bg-forest-900/10'}`} />
                <span className={`relative ${on ? 'text-ivory-50' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-full bg-forest-900 px-3 py-1.5 text-[0.75rem] font-medium text-ivory-50 opacity-0 transition-opacity duration-[var(--duration-fast)] group-hover:opacity-100 group-focus-visible:opacity-100">{p.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
