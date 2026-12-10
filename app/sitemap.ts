import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';

// Only indexable pages with real content. "Opening soon" pages stay out (they are noindex).
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  return [
    { url: site.url, changeFrequency: 'daily', priority: 1 },
    { url: u('/destinations'), changeFrequency: 'monthly', priority: 0.9 },
    { url: u('/seasons'), changeFrequency: 'monthly', priority: 0.8 },
    { url: u('/plan'), changeFrequency: 'yearly', priority: 0.6 },
    ...guides.map((g) => ({ url: u(`/destinations/${g.slug}`), changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...guides.flatMap((g) => g.places.filter((p) => !p.href && placeDetails[`${g.slug}/${p.slug}`]).map((p) => ({ url: u(`/destinations/${g.slug}/${p.slug}`), changeFrequency: 'monthly' as const, priority: 0.7 }))),
    { url: u('/faqs'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/trust'), changeFrequency: 'monthly', priority: 0.5 },
    { url: u('/credits'), priority: 0.1 },
  ];
}
