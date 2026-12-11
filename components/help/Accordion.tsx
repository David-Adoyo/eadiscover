import Link from 'next/link';
import type { QA } from '@/lib/help';

export function Accordion({ items }: { items: QA[] }) {
  return (
    <div>
      {items.map((f) => (
        <details key={f.q} className="group border-b border-forest-900/15 first:border-t">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[1.125rem] font-semibold tracking-[-0.015em] text-forest-900 [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand-200 transition-transform duration-[var(--duration-base)] group-open:rotate-45">
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </span>
          </summary>
          <div className="pb-6 pr-12">
            <p className="max-w-[62ch] text-charcoal-900">{f.a}</p>
            {f.link && <Link href={f.link.href} className="link-underline mt-3 inline-block font-medium text-forest-900">{f.link.label}</Link>}
          </div>
        </details>
      ))}
    </div>
  );
}

export function PageIntro({ eyebrow, title, lede }: { eyebrow: string; title: React.ReactNode; lede: string }) {
  return (
    <section className="pt-[var(--header-h)]">
      <div className="wrap pb-14 pt-[clamp(3rem,12svh,8rem)] md:pb-20">
        <p className="eyebrow text-ochre-700">{eyebrow}</p>
        <h1 className="display mt-4 max-w-[14ch] text-display-xl text-forest-900 max-sm:text-[2.125rem] [&_em]:text-ochre-700">{title}</h1>
        <p className="mt-6 max-w-[52ch] text-lead text-charcoal-900">{lede}</p>
      </div>
    </section>
  );
}
