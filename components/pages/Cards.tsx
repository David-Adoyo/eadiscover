import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { categories, markets } from '@/lib/data';
import type { ImageId } from '@/lib/images.generated';

/** Editorial photo card: the title is set on the photograph, the way a magazine would. */
export function InsetCard({ href, image, title, line, tag, sizes, className = '' }: { href: string; image: ImageId; title: string; line?: string; tag?: string; sizes: string; className?: string }) {
  return (
    <Link href={href} className={`on-dark group relative block overflow-hidden rounded-[var(--radius-card)] bg-forest-900 text-ivory-50 ${className}`}>
      <Photo id={image} sizes={sizes} className="transition-transform duration-[1400ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.045]" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,22,19,0.78),rgba(10,22,19,0.05)_55%)] transition-opacity duration-[var(--duration-slow)] group-hover:opacity-90" />
      {tag && <span className="glass absolute left-4 top-4 rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-ivory-50">{tag}</span>}
      <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="display block text-[clamp(1.75rem,1.4rem+1vw,2.375rem)] leading-[0.95]">{title}</span>
          {line && <span className="mt-1.5 block truncate text-[0.875rem] text-ivory-50/85">{line}</span>}
        </span>
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ivory-50/40 transition-[transform,background-color,color] duration-[var(--duration-base)] group-hover:-rotate-45 group-hover:bg-ivory-50 group-hover:text-forest-900">
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
