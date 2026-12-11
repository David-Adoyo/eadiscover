import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

const privateAreas = ['/styleguide', '/preview', '/search', '/saved', '/account', '/partner$', '/partner/', '/admin', '/pay/', '/sign-in', '/reset-password', '/auth/', '/api/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privateAreas },
      // AI search and answer engines may read the public guides so they can cite them.
      { userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended'], allow: '/', disallow: privateAreas },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
