'use client';
import { useEffect, useState } from 'react';

/** Sticky in-page contents. Highlights the section in view; plain anchors without JS. */
export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="In this guide" className="sticky top-[calc(var(--header-h)+0.5rem)] z-30 flex justify-center px-3">
      <ul className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-forest-900/95 p-1 shadow-[0_8px_24px_rgba(15,30,27,0.18)] backdrop-blur-md [scrollbar-width:none]">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? 'location' : undefined}
              className={`press inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-4 text-[0.875rem] font-medium transition-colors duration-[var(--duration-base)] ${active === i.id ? 'bg-ivory-50 text-forest-900' : 'text-ivory-50 hover:bg-ivory-50/15'}`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
