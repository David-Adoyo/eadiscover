import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CountryGuide } from '@/components/guide/CountryGuide';
import { guideBySlug, guides } from '@/lib/guides';
import { img } from '@/lib/images.generated';

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ market: g.slug }));

export async function generateMetadata({ params }: { params: Promise<{ market: string }> }): Promise<Metadata> {
  const g = guideBySlug((await params).market);
  if (!g) return {};
  const i = img[g.hero.image];
  return {
    title: g.seoTitle,
    description: g.seoDesc,
    alternates: { canonical: `/destinations/${g.slug}` },
    openGraph: { title: g.seoTitle, description: g.seoDesc, images: [{ url: i.src, width: i.width, height: i.height, alt: i.alt }] },
  };
}

export default async function MarketPage({ params }: { params: Promise<{ market: string }> }) {
  const g = guideBySlug((await params).market);
  if (!g) notFound();
  return <CountryGuide g={g} />;
}
