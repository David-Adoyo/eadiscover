import 'server-only';
import { supabasePublic } from '@/lib/supabase/public';
import { placeByKey } from '@/lib/guides/placeIndex';
import { categories } from '@/lib/data';
import type { ImageId } from '@/lib/images.generated';
import type { RouteStop } from '@/lib/commerce/pricing';
import { asPhotos, type ListingPhoto } from '@/lib/listingPhotos';

export type Trip = {
  slug: string; title: string; summary: string | null; market: string; productType: string; days: number | null; durationLabel: string | null;
  fromMinor: number | null; currency: string; route: string[]; partner: string; image: ImageId; imagePlace: string | null; photo: ListingPhoto | null;
};

export type TripFilter = { market?: string; place?: string; type?: string; category?: string; length?: 'short' | 'week' | 'long'; group?: 'private' | 'group'; partnerId?: string; limit?: number };

/** Published trips from verified partners. Sample/demo rows are never included. */
export async function findTrips(f: TripFilter = {}): Promise<Trip[]> {
  const db = supabasePublic();
  if (!db) return [];
  let q = db.from('listings')
    .select('slug, title, summary, market, product_type, category_slug, duration_days, duration_label, from_price_minor, currency, itinerary, destination_slug, places, photos, published_at, partners!inner(name, status, slug)')
    .eq('status', 'published').eq('is_demo', false).is('deleted_at', null).eq('partners.status', 'verified')
    .order('published_at', { ascending: false }).limit(f.limit ?? 60);
  if (f.market) q = q.eq('market', f.market);
  if (f.place) q = q.contains('places', [f.place]);
  if (f.type) q = q.eq('product_type', f.type);
  if (f.category) q = q.eq('category_slug', f.category);
  if (f.length === 'short') q = q.lte('duration_days', 3);
  if (f.length === 'week') q = q.gte('duration_days', 4).lte('duration_days', 7);
  if (f.length === 'long') q = q.gte('duration_days', 8);
  if (f.group) q = q.in('details->>group_style', [f.group, 'both']);
  if (f.partnerId) q = q.eq('partner_id', f.partnerId);
  const { data, error } = await q;
  if (error || !data) return [];
  return data.map((l) => {
    const stops = (l.itinerary ?? []) as RouteStop[];
    const first = placeByKey(f.place) ?? placeByKey(l.destination_slug) ?? placeByKey((l.places as string[])[0]);
    const cat = categories.find((c) => c.slug === l.category_slug) ?? categories[0]!;
    return {
      slug: l.slug, title: l.title, summary: l.summary, market: l.market, productType: l.product_type, days: l.duration_days, durationLabel: l.duration_label,
      fromMinor: l.from_price_minor, currency: l.currency, partner: (l.partners as unknown as { name: string }).name,
      route: stops.length ? [...new Set(stops.map((s) => placeByKey(s.place)?.name ?? s.name).filter(Boolean))] : first ? [first.name] : [],
      image: first?.image ?? cat.image, imagePlace: first?.name ?? null, photo: asPhotos(l.photos)[0] ?? null,
    };
  });
}

/** A trip card plus why it was suggested and what it would cost this group. */
export type MatchedTrip = Trip & { match: import('@/lib/match').Match };

/** Live trips ranked against a trip-planner request (see lib/match.ts). */
export async function matchTrips(req: import('@/lib/match').MatchRequest, limit = 4): Promise<MatchedTrip[]> {
  const db = supabasePublic();
  if (!db) return [];
  const [{ rankTrips }, { getRates }] = await Promise.all([import('@/lib/match'), import('@/lib/fx')]);
  let q = db.from('listings')
    .select('slug, market, places, duration_days, price_tiers, currency, category_slug, partners!inner(status)')
    .eq('status', 'published').eq('is_demo', false).is('deleted_at', null).eq('partners.status', 'verified').limit(200);
  if (req.markets.length) q = q.in('market', req.markets);
  const [{ data, error }, rates] = await Promise.all([q, getRates()]);
  if (error || !data?.length) return [];
  const ranked = rankTrips(data.map((l) => ({
    slug: l.slug, market: l.market, places: (l.places ?? []) as string[], days: l.duration_days,
    tiers: (l.price_tiers ?? []) as import('@/lib/commerce/pricing').PriceTier[], currency: l.currency, category: l.category_slug,
  })), req, rates, limit);
  if (!ranked.length) return [];
  const cards = new Map((await findTrips({ limit: 200 })).map((t) => [t.slug, t]));
  return ranked.flatMap((m) => { const t = cards.get(m.slug); return t ? [{ ...t, match: m }] : []; });
}
