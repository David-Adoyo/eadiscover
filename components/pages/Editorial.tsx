import { Photo } from '@/components/ui/Photo';
import type { ImageId } from '@/lib/images.generated';

/** Numbered points in a two-column grid (shared by About, Responsible travel and others). */
export function Points({ items, tone = 'light' }: { items: [string, string][]; tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark';
  return (
    <ol className="grid gap-10 sm:grid-cols-2">
      {items.map(([t, d], i) => (
        <li key={t} className={`border-t pt-5 ${dark ? 'border-ivory-50/20' : 'border-forest-900/15'}`}>
          <span className={`text-[0.75rem] font-semibold tabular-nums tracking-[0.14em] ${dark ? 'text-ochre-200' : 'text-ochre-700'}`}>{String(i + 1).padStart(2, '0')}</span>
          <h3 className={`mt-2 text-[1.125rem] font-semibold ${dark ? 'text-ivory-50' : 'text-forest-900'}`}>{t}</h3>
          <p className={`mt-2 ${dark ? 'text-ivory-50/75' : 'text-stone-600'}`}>{d}</p>
        </li>
      ))}
    </ol>
  );
}

/** A section with a heading column and a content column. */
export function Split({ id, title, intro, children, className = '' }: { id: string; title: React.ReactNode; intro?: string; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={`${id}-h`} id={id} className={`section scroll-mt-24 ${className}`}>
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id={`${id}-h`} className="display text-display-md text-forest-900 [&_em]:text-ochre-700">{title}</h2>
          {intro && <p className="mt-5 max-w-[42ch] text-stone-600">{intro}</p>}
        </div>
        <div className="lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

export function WidePhoto({ id, position }: { id: ImageId; position?: string }) {
  return (
    <div className="wrap">
      <div className="panel relative aspect-[4/3] overflow-hidden bg-sand-200 md:aspect-[21/9]"><Photo id={id} sizes="100vw" position={position} /></div>
    </div>
  );
}
