import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';
import { categories, stories } from '@/lib/data';
import { legalDocs } from '@/lib/legal';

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
    { url: u('/experiences'), changeFrequency: 'daily', priority: 0.8 },
    ...categories.filter((c) => c.slug !== 'celebrations').map((c) => ({ url: u(`/experiences/${c.slug}`), changeFrequency: 'weekly' as const, priority: 0.6 })),
    { url: u('/stories'), changeFrequency: 'weekly', priority: 0.6 },
    ...stories.filter((s) => s.status === 'published').map((s) => ({ url: u(`/stories/${s.slug}`), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...['/about', '/contact', '/experts', '/responsible-travel', '/partners'].map((p) => ({ url: u(p), changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...legalDocs.map((d) => ({ url: u(`/legal/${d.slug}`), changeFrequency: 'yearly' as const, priority: 0.2 })),
    { url: u('/credits'), priority: 0.1 },
  ];
}
