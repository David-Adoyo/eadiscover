import { img, type ImageId } from '@/lib/images.generated';
import { isPlaceholder, site } from '@/config/site';

/** Absolute URL on this site. */
export const abs = (p: string) => (p.startsWith('http') ? p : `${site.url}${p.startsWith('/') ? p : `/${p}`}`);

/** Open Graph / social image from a site photo (the 2000px landscape version). */
export function ogImage(id: ImageId) {
  const i = img[id];
  return { url: i.src, width: i.width, height: i.height, alt: i.alt };
}

/** Standard metadata bundle for an indexable page with a hero photo. */
export function pageMeta({ title, description, path, image, type = 'website' }: { title: string; description: string; path: string; image?: ImageId; type?: 'website' | 'article' }) {
  const images = image ? [ogImage(image)] : undefined;
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, type, ...(images ? { images } : {}) },
    twitter: { card: 'summary_large_image' as const, title, description, ...(images ? { images: images.map((x) => x.url) } : {}) },
  };
}

export type Crumb = { label: string; href?: string };
export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, ...(c.href ? { item: abs(c.href) } : {}) })),
  };
}

export const organizationLd = () => ({
  '@type': ['Organization', 'TravelAgency'], '@id': `${site.url}/#org`, name: site.name, url: site.url,
  logo: abs('/icons/icon-512.png'), description: site.description,
  areaServed: ['Kenya', 'Tanzania', 'Uganda', 'Rwanda'].map((n) => ({ '@type': 'Country', name: n })),
  ...(Object.values(site.social ?? {}).filter((v) => v && !isPlaceholder(v)).length ? { sameAs: Object.values(site.social).filter((v) => v && !isPlaceholder(v)) } : {}),
});

/** Inline JSON-LD; `<` escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
