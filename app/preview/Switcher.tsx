import Link from 'next/link';

const all = [
  { href: '/preview/a', label: 'A · Safari journal' },
  { href: '/preview/b', label: 'B · Cinematic' },
  { href: '/preview/c', label: 'C · Bright & bold' },
];

/** Floating bar to move between the design previews. Not part of any design. */
export function Switcher({ current }: { current: 'a' | 'b' | 'c' }) {
  return (
    <nav aria-label="Design previews" className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[80] flex justify-center px-3 font-sans">
      <ul className="flex items-center gap-1 overflow-x-auto rounded-full bg-black/80 p-1 text-[0.8125rem] text-white shadow-lg backdrop-blur [scrollbar-width:none]">
        <li><Link href="/preview" className="block rounded-full px-3 py-2 text-white/70 hover:text-white">All</Link></li>
        {all.map((p) => (
          <li key={p.href}><Link href={p.href} aria-current={p.href.endsWith(current) ? 'page' : undefined} className="block whitespace-nowrap rounded-full px-3 py-2 aria-[current=page]:bg-white aria-[current=page]:text-black">{p.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
