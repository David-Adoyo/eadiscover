'use client';
import Link from 'next/link';
import { useSaved } from '@/lib/saved';
import { listings, markets } from '@/lib/data';
import { Photo } from '@/components/ui/Photo';
import { SampleBadge } from '@/components/ui/Badge';
import { SaveButton } from '@/components/ui/SaveButton';

export function SavedList() {
  const { list } = useSaved();
  const items = listings.filter((l) => list.includes(l.id));
  const places = markets.flatMap((m) => m.topDestinations.filter((d) => d.image && list.includes(`place:${m.slug}/${d.slug}`)).map((d) => ({ ...d, m })));
  if (!items.length && !places.length) return <p className="mt-12 text-lead">Nothing saved yet. Tap the heart on any destination or experience to keep it here. <Link href="/experiences" className="link-underline text-forest-900">Browse experiences</Link></p>;
  return (
    <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {places.map(({ m, ...d }) => (
        <li key={`${m.slug}/${d.slug}`} className="relative">
          <Link href={`/destinations/${m.slug}/${d.slug}`} className="block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[16px]">{d.image && <Photo id={d.image} sizes="25vw" />}</div>
            <p className="mt-3 text-[0.8125rem] text-stone-600">Destination · {m.label}</p>
            <h2 className="display text-[1.5rem] leading-tight text-forest-900">{d.name}</h2>
          </Link>
          <SaveButton id={`place:${m.slug}/${d.slug}`} label={d.name} className="absolute right-3 top-3" />
        </li>
      ))}
      {items.map((l) => (
        <li key={l.id} className="relative">
          <Link href={`/experiences/${l.category}/${l.id}`} className="block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[16px]"><Photo id={l.image} sizes="25vw" /><SampleBadge className="absolute left-3 top-3" /></div>
            <p className="mt-3 text-[0.8125rem] text-stone-600">{l.place}</p>
            <h2 className="display text-[1.5rem] leading-tight text-forest-900">{l.title}</h2>
          </Link>
          <SaveButton id={l.id} label={l.title} className="absolute right-3 top-3" />
        </li>
      ))}
    </ul>
  );
}
