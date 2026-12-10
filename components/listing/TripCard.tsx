import Link from 'next/link';
import Image from 'next/image';
import { Photo } from '@/components/ui/Photo';
import { photoUrl } from '@/lib/listingPhotos';
import { Converted } from '@/components/fx/Fx';
import { money } from '@/lib/commerce/commission';
import type { Trip } from '@/lib/trips';

/** A partner trip: photo of its first destination, route, length and starting price. */
export function TripCard({ t, sizes = '(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw' }: { t: Trip; sizes?: string }) {
  const len = t.days ? `${t.days} day${t.days === 1 ? '' : 's'}` : t.durationLabel;
  return (
    <li className="group relative overflow-hidden rounded-[var(--radius-panel)] bg-sand-200">
      <Link href={`/listings/${t.slug}`} className="flex h-full min-h-[22rem] flex-col justify-end">
        <div className="absolute inset-0">{t.photo
          ? <Image src={photoUrl(t.photo.path)} alt="" fill sizes={sizes} quality={70} className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.05]" />
          : <Photo id={t.image} sizes={sizes} alt="" className="transition-transform duration-[1200ms] group-hover:scale-[1.05]" />}</div>
        {!t.photo && t.imagePlace && <span className="absolute left-3 top-3 on-dark rounded-full bg-forest-950/70 px-3 py-1 text-[0.75rem] text-ivory-50">{t.imagePlace}</span>}
        <span className="relative m-2 rounded-[var(--radius-card)] bg-paper p-4 text-forest-900">
          <span className="block text-[0.8125rem] text-stone-600">{[len, t.partner].filter(Boolean).join(' · ')}</span>
          <span className="mt-0.5 block text-[1.125rem] font-semibold leading-tight tracking-[-0.02em]">{t.title}</span>
          {t.route.length > 1 && <span className="mt-1.5 block truncate text-[0.8125rem] text-charcoal-900">{t.route.join(' → ')}</span>}
          {t.fromMinor != null && <span className="mt-2 block text-[0.9375rem]">From <strong className="tabular-nums">{money(t.fromMinor, t.currency)}</strong> <span className="text-stone-600">per person</span><Converted minor={t.fromMinor} currency={t.currency} className="block text-[0.8125rem] text-stone-600" /></span>}
        </span>
      </Link>
    </li>
  );
}
