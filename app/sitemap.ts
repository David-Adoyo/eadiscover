import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
// Only indexable pages. Stage 3 adds destinations as their content becomes substantial.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: 'daily', priority: 1 }, { url: `${site.url}/destinations/kenya`, changeFrequency: 'monthly', priority: 0.8 }, { url: `${site.url}/credits`, priority: 0.1 }];
}
