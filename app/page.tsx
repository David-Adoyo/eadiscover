import type { Metadata } from 'next';
import { organizationLd } from '@/lib/seo';
import { connection } from 'next/server';
import { HeroStage } from '@/components/home/HeroStage';
import { Chapters } from '@/components/home/Chapters';
import { Journeys } from '@/components/home/Journeys';
import { Begin } from '@/components/home/Begin';
import { HomePager } from '@/components/home/HomePager';
import { site } from '@/config/site';

export const metadata: Metadata = {
  title: { absolute: 'East Africa safari & travel guide · East Africa Discover' },
  description: 'Plan a trip to East Africa with independent guides to Kenya, Tanzania, Zanzibar, Uganda and Rwanda: when to go, where to stay and trips from verified local partners.',
  alternates: { canonical: '/' },
};

/**
 * The homepage is four full-screen pages; everything else is one link away.
 * 01 Discover (interactive hero) · 02 Four chapters (stacked scenes) · 03 Journeys · 04 Begin
 */
export default async function Home({ searchParams }: { searchParams: Promise<{ hero?: string }> }) {
  await connection(); // render per request so the Living Hero matches the real time in East Africa
  // Review aid: /?hero=dawn|day|golden|night previews each Living Hero state.
  const h = (await searchParams).hero;
  const force = h === 'dawn' || h === 'day' || h === 'golden' || h === 'night' ? h : undefined;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationLd(),
      { '@type': 'WebSite', '@id': `${site.url}/#website`, name: site.name, url: site.url, inLanguage: 'en-GB', publisher: { '@id': `${site.url}/#org` }, potentialAction: { '@type': 'SearchAction', target: `${site.url}/search?where={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ],
  };
  return (
    <div className="home-pages">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <HeroStage force={force} />
      <Chapters />
      <Journeys />
      <Begin />
      <HomePager />
    </div>
  );
}
