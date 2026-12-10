import type { Metadata } from 'next';
import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseUrl } from '@/lib/supabase/env';
import { Photo } from '@/components/ui/Photo';
import { ButtonLink } from '@/components/ui/Button';
import { MARKETS } from '@/lib/partner';

export const metadata: Metadata = { title: 'Moments from our travellers', description: 'Photos and words from travellers who booked their trip through East Africa Discover, published with their consent.' };
export const revalidate = 300;

const pub = (path: string) => `${supabaseUrl}/storage/v1/object/public/public-media/${path}`;

export default async function Moments() {
  const sb = await supabaseServer();
  const { data } = await sb.from('moments').select('id, display_name, place, market, trip_month, trip_year, description, published_at, moment_images(public_path, alt, position)').eq('status', 'approved').order('featured', { ascending: false }).order('published_at', { ascending: false }).limit(60);
  const moments = (data ?? []).map((m) => ({ ...m, cover: ((m.moment_images ?? []) as { public_path: string | null; alt: string | null; position: number }[]).filter((i) => i.public_path).sort((a, b) => a.position - b.position)[0] })).filter((m) => m.cover);
  return (
    <div className="pt-[var(--header-h)]">
      <section className="wrap pb-12 pt-[clamp(1.5rem,5svh,3rem)]">
        <p className="text-[0.9375rem] font-medium text-ochre-700">Moments</p>
        <h1 className="display mt-2 text-display-lg text-forest-900">From <em className="text-ochre-700">our travellers</em></h1>
        <p className="mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-charcoal-900">Every moment here comes from someone who booked their trip with us, shared with their permission and checked by our editors. We never stage or invent them.</p>
      </section>
      {moments.length ? (
        <section aria-label="Traveller moments" className="wrap columns-1 gap-4 pb-24 sm:columns-2 lg:columns-3">
          {moments.map((m) => (
            <figure key={m.id} className="mb-4 break-inside-avoid overflow-hidden rounded-[var(--radius-panel)] bg-sand-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pub(m.cover!.public_path!)} alt={m.cover!.alt ?? `A traveller’s photo from ${m.place}`} loading="lazy" decoding="async" className="h-auto w-full" />
              <figcaption className="p-5">
                <p className="font-semibold text-forest-900">{m.place}{m.market ? `, ${MARKETS.find(([k]) => k === m.market)?.[1]}` : ''}</p>
                {m.description && <p className="mt-2 text-[0.9375rem] text-charcoal-900">{m.description}</p>}
                <p className="mt-3 text-[0.8125rem] text-stone-600">{m.display_name}{m.trip_month && m.trip_year ? ` · ${new Date(m.trip_year, m.trip_month - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' })}` : ''}</p>
              </figcaption>
            </figure>
          ))}
        </section>
      ) : (
        <section className="wrap grid gap-8 pb-24 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)]"><Photo id="storySlow" sizes="(min-width: 1024px) 50vw, 94vw" alt="" /></div>
          <div>
            <h2 className="text-[1.75rem] font-semibold tracking-[-0.02em] text-forest-900">The first moments are still to come</h2>
            <p className="mt-3 text-charcoal-900">Bookings have only just opened, so no traveller has shared a moment yet. When they do, you’ll see them here, exactly as they shared them.</p>
            <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/destinations" arrow>Start planning</ButtonLink><ButtonLink href="/account/moments" variant="sand">Share yours</ButtonLink></div>
            <p className="mt-4 text-[0.875rem] text-stone-600">Have an invitation from our team? Open the link in your email. <Link href="/trust" className="link-underline text-forest-900">How we handle your photos</Link></p>
          </div>
        </section>
      )}
    </div>
  );
}
