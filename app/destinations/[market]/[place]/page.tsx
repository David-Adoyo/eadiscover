import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlacePage } from '@/components/guide/PlacePage';
import { guideBySlug, guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';
import { img } from '@/lib/images.generated';
import { findTrips } from '@/lib/trips';
import { getRates } from '@/lib/fx';
import { FxRates } from '@/components/fx/Fx';

export const dynamicParams = false;
/** Partner trips can appear at any time; refresh the cached page every five minutes. */
export const revalidate = 300;
export const generateStaticParams = () =>
  guides.flatMap((g) => g.places.filter((p) => !p.href && placeDetails[`${g.slug}/${p.slug}`]).map((p) => ({ market: g.slug, place: p.slug })));

function find(market: string, place: string) {
  const g = guideBySlug(market);
  const p = g?.places.find((x) => x.slug === place && !x.href);
  const d = placeDetails[`${market}/${place}`];
  return g && p && d ? { g, p, d } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ market: string; place: string }> }): Promise<Metadata> {
  const { market, place } = await params;
  const f = find(market, place);
  if (!f) return {};
  const where = f.g.slug === 'zanzibar' ? 'Zanzibar, Tanzania' : f.g.name;
  const title = `${f.p.name}, ${where}: when to go & what to do`;
  const tail = ' When to go, how to get there and trips from verified local partners.';
  const fit = (t: string, n = 160) => (t.length <= n ? t : `${t.slice(0, t.lastIndexOf(' ', n - 1))}…`);
  const description = f.p.line.length + tail.length <= 160 ? f.p.line + tail : fit(f.p.line);
  const i = img[f.p.image];
  return {
    title,
    description,
    alternates: { canonical: `/destinations/${f.g.slug}/${f.p.slug}` },
    openGraph: { title, description, url: `/destinations/${f.g.slug}/${f.p.slug}`, images: [{ url: i.src, width: i.width, height: i.height, alt: i.alt }] },
  };
}

export default async function Page({ params }: { params: Promise<{ market: string; place: string }> }) {
  const { market, place } = await params;
  const f = find(market, place);
  if (!f) notFound();
  const trips = await findTrips({ place: `${market}/${place}`, limit: 6 });
  const rates = trips.length ? await getRates() : null;
  return <>{trips.length > 0 && <FxRates rates={rates} />}<PlacePage {...f} trips={trips} /></>;
}
