import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';
import { categories, stories } from '@/lib/data';
import { legalDocs } from '@/lib/legal';
import { supabasePublic } from '@/lib/supabase/public';
import { img } from '@/lib/images.generated';
import { experienceGuides } from '@/lib/experienceContent';
import { journeys } from '@/lib/journeys';

// Only indexable pages with real content. "Opening soon" pages stay out (they are noindex).
export const revalidate = 3600;

/** Live trips from verified partners (never demo rows). */
async function liveTrips() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('listings').select('slug, updated_at, partners!inner(status)').eq('status', 'published').eq('is_demo', false).is('deleted_at', null).eq('partners.status', 'verified').limit(5000);
  return data ?? [];
}

/** Verified partners with a public profile. */
async function experts() {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('partners').select('slug, updated_at').eq('status', 'verified').eq('is_demo', false).is('deleted_at', null).not('slug', 'is', null).limit(5000);
  return data ?? [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => `${site.url}${p}`;
  const pic = (id: keyof typeof img) => [u(img[id].src)];
  const [trips, pros] = await Promise.all([liveTrips(), experts()]);
  return [
    { url: site.url, changeFrequency: 'daily', priority: 1 },
    { url: u('/destinations'), changeFrequency: 'monthly', priority: 0.9 },
    { url: u('/seasons'), changeFrequency: 'monthly', priority: 0.8 },
    { url: u('/plan'), changeFrequency: 'yearly', priority: 0.6 },
    ...guides.map((g) => ({ url: u(`/destinations/${g.slug}`), changeFrequency: 'monthly' as const, priority: 0.9, images: pic(g.hero.image) })),
    ...guides.flatMap((g) => g.places.filter((p) => !p.href && placeDetails[`${g.slug}/${p.slug}`]).map((p) => ({ url: u(`/destinations/${g.slug}/${p.slug}`), changeFrequency: 'monthly' as const, priority: 0.8, images: pic(p.image) }))),
    { url: u('/faqs'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/trust'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/experiences'), changeFrequency: 'daily', priority: 0.8 },
    ...categories.filter((c) => experienceGuides.some((g) => g.slug === c.slug)).map((c) => ({ url: u(`/experiences/${c.slug}`), changeFrequency: 'weekly' as const, priority: 0.7, images: pic(c.image) })),
    ...trips.map((t) => ({ url: u(`/listings/${t.slug}`), lastModified: t.updated_at ? new Date(t.updated_at) : undefined, changeFrequency: 'weekly' as const, priority: 0.7 })),
    { url: u('/stays'), changeFrequency: 'daily', priority: 0.7 },
    ...pros.map((p) => ({ url: u(`/experts/${p.slug}`), lastModified: p.updated_at ? new Date(p.updated_at) : undefined, changeFrequency: 'weekly' as const, priority: 0.6 })),
    { url: u('/journeys'), changeFrequency: 'monthly', priority: 0.8, images: pic('tanzania') },
    ...journeys.map((j) => ({ url: u(`/journeys/${j.slug}`), changeFrequency: 'monthly' as const, priority: 0.7, images: pic(j.image) })),
    { url: u('/celebrations'), changeFrequency: 'monthly', priority: 0.7, images: pic('celebrations') },
    { url: u('/stories'), changeFrequency: 'weekly', priority: 0.6 },
    ...stories.filter((s) => s.status === 'published').map((s) => ({ url: u(`/stories/${s.slug}`), changeFrequency: 'monthly' as const, priority: 0.6, images: pic(s.image) })),
    ...['/about', '/contact', '/experts', '/responsible-travel', '/partners'].map((p) => ({ url: u(p), changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...legalDocs.map((d) => ({ url: u(`/legal/${d.slug}`), changeFrequency: 'yearly' as const, priority: 0.2 })),
    { url: u('/credits'), priority: 0.1 },
  ];
}
