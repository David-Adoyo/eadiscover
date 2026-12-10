import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { SampleBadge } from '@/components/ui/Badge';
import { DesktopSearch, MobileSearch } from '@/components/home/SearchBar';
import { searchAll } from '@/lib/search';
import { monthNames } from '@/lib/data';

export const metadata: Metadata = { title: 'Search', robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const where = (sp.where ?? '').slice(0, 80);
  const when = sp.when && /^\d{4}-\d{2}$/.test(sp.when) ? `${monthNames[Number(sp.when.slice(5)) - 1]} ${sp.when.slice(0, 4)}` : 'Any month';
  const adults = Math.min(12, Math.max(1, Number(sp.adults) || 2));
  const children = Math.min(12, Math.max(0, Number(sp.children) || 0));
  const r = searchAll(where);
  const total = r.places.length + r.categories.length + r.listings.length;
  return (
    <div className="pt-[var(--header-h)]">
      <section className="bg-sand-100">
        <div className="wrap py-12 md:py-16">
          <h1 className="display text-display-md text-forest-900">{where ? <>Results for <em>“{where}”</em></> : <>Search <em>East Africa</em></>}</h1>
          <p className="mt-3 text-stone-600" role="status">{total} result{total === 1 ? '' : 's'} · {when} · {adults} adult{adults === 1 ? '' : 's'}{children ? `, ${children} child${children === 1 ? '' : 'ren'}` : ''}</p>
          <div className="mt-8 hidden md:block"><DesktopSearch /></div>
          <div className="mt-8 md:hidden"><MobileSearch /></div>
        </div>
      </section>
      <div className="wrap space-y-16 py-16">
        {total === 0 && (
          <div className="max-w-xl">
            <p className="text-lead">Nothing matches that yet. Try a country, a park or an experience — or <Link href="/plan" className="link-underline text-forest-900">tell us what you’re looking for</Link>.</p>
          </div>
        )}
        {r.places.length > 0 && (
          <section aria-labelledby="r-places">
            <h2 id="r-places" className="eyebrow text-ochre-700">Places</h2>
            <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {r.places.map((p) => <li key={p.href} className="border-b border-forest-900/12"><Link href={p.href} className="flex min-h-14 items-center justify-between gap-4 py-3"><span className="display text-[1.5rem] text-forest-900">{p.label}</span><span className="text-[0.8125rem] text-stone-600">{p.sub}</span></Link></li>)}
            </ul>
          </section>
        )}
        {r.categories.length > 0 && (
          <section aria-labelledby="r-cats">
            <h2 id="r-cats" className="eyebrow text-ochre-700">Experiences</h2>
            <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {r.categories.map((c) => <li key={c.slug}><Link href={`/experiences/${c.slug}`} className="group block"><div className="relative aspect-square overflow-hidden rounded-[16px]"><Photo id={c.image} sizes="20vw" className="transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.04]" /></div><p className="display mt-2 text-[1.375rem] text-forest-900">{c.name}</p></Link></li>)}
            </ul>
          </section>
        )}
        {r.listings.length > 0 && (
          <section aria-labelledby="r-list">
            <h2 id="r-list" className="eyebrow text-ochre-700">Sample listings</h2>
            <ul className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {r.listings.map((l) => <li key={l.id}><Link href={`/experiences/${l.category}/${l.id}`} className="group block"><div className="relative aspect-[4/5] overflow-hidden rounded-[16px]"><Photo id={l.image} sizes="25vw" className="transition-transform duration-[var(--duration-slow)] group-hover:scale-[1.04]" /><SampleBadge className="absolute left-3 top-3" /></div><p className="mt-3 text-[0.8125rem] text-stone-600">{l.place}</p><h3 className="display text-[1.5rem] leading-tight text-forest-900">{l.title}</h3></Link></li>)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
