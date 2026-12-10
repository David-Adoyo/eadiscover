import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { categories, markets } from '@/lib/data';
import type { ImageId } from '@/lib/images.generated';

/** Pebble-style card: photograph with an inset caption tab. */
export function InsetCard({ href, image, title, line, tag, sizes, className = '' }: { href: string; image: ImageId; title: string; line?: string; tag?: string; sizes: string; className?: string }) {
  return (
    <Link href={href} className={`group relative block overflow-hidden rounded-[var(--radius-panel)] bg-forest-900 ${className}`}>
      <Photo id={image} sizes={sizes} className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.05]" />
      {tag && <span className="glass absolute left-3 top-3 rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-ivory-50">{tag}</span>}
      <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-3 rounded-[var(--radius-card)] bg-sand-100 p-4 text-forest-900">
        <span className="min-w-0">
          <span className="block text-[1.125rem] font-semibold leading-tight tracking-[-0.02em]">{title}</span>
          {line && <span className="mt-0.5 block truncate text-[0.8125rem] text-stone-600">{line}</span>}
        </span>
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-900 text-ivory-50 transition-transform duration-[var(--duration-base)] group-hover:-rotate-45">
          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </span>
    </Link>
  );
}

export function MarketGrid() {
  return (
    <section aria-labelledby="markets-title" className="section">
      <div className="wrap">
        <h2 id="markets-title" className="display text-display-md text-forest-900">Where to <em className="text-ochre-700">go</em></h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {markets.map((m) => (
            <li key={m.slug}><InsetCard href={m.href} image={m.image} title={m.name} line={m.parent ? 'Tanzania' : m.bestFor.join(' · ')} sizes="(min-width:1024px) 20vw, (min-width:640px) 50vw, 100vw" className="aspect-[3/4]" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CategoryGrid() {
  return (
    <section aria-labelledby="cats-title" className="section">
      <div className="wrap">
        <h2 id="cats-title" className="display text-display-md text-forest-900">Start with <em className="text-ochre-700">what moves you</em></h2>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug}><InsetCard href={`/experiences/${c.slug}`} image={c.image} title={c.name} line={c.line} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
