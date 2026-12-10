import { connection } from 'next/server';
import { HeroStage } from '@/components/home/HeroStage';
import { Landscapes } from '@/components/home/Landscapes';
import { Journeys } from '@/components/home/Journeys';
import { Begin } from '@/components/home/Begin';
import { HomePager } from '@/components/home/HomePager';
import { site } from '@/config/site';

/**
 * The homepage is four full-screen pages; everything else is one link away.
 * 01 Discover (interactive hero) · 02 Landscapes · 03 Journeys · 04 Begin
 */
export default async function Home({ searchParams }: { searchParams: Promise<{ hero?: string }> }) {
  await connection(); // render per request so the Living Hero matches the real time in East Africa
  // Review aid: /?hero=dawn|day|golden|night previews each Living Hero state.
  const h = (await searchParams).hero;
  const force = h === 'dawn' || h === 'day' || h === 'golden' || h === 'night' ? h : undefined;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: site.name, url: site.url, logo: `${site.url}/icons/icon-512.png` },
      { '@type': 'WebSite', name: site.name, url: site.url, potentialAction: { '@type': 'SearchAction', target: `${site.url}/search?where={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ],
  };
  return (
    <div className="home-pages">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <HeroStage now={new Date()} force={force} />
      <Landscapes />
      <Journeys />
      <Begin />
      <HomePager />
    </div>
  );
}
