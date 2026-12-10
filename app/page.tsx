import { connection } from 'next/server';
import { Hero } from '@/components/home/Hero';
import { ExploreMarkets } from '@/components/home/ExploreMarkets';
import { ExperienceMosaic } from '@/components/home/ExperienceMosaic';
import { SeasonsTeaser } from '@/components/home/SeasonsTeaser';
import { Listings } from '@/components/home/Listings';
import { Celebrate, ExpertsPreview, JourneySection, Newsletter, PartnerInvite, Stories, TrustAndResponsibility } from '@/components/home/Sections';
import { MomentsSection } from '@/components/home/Moments';
import { SectionHead } from '@/components/ui/SectionHead';
import { site } from '@/config/site';

export default async function Home({ searchParams }: { searchParams: Promise<{ hero?: string }> }) {
  await connection(); // render per request so the Living Hero matches the real time in East Africa
  const now = new Date();
  // Review aid: /?hero=dawn|day|golden|night previews each Living Hero state.
  const h = (await searchParams).hero;
  const force = h === 'dawn' || h === 'day' || h === 'golden' || h === 'night' ? h : undefined;
  const eatMonth = new Date(now.getTime() + 3 * 3600_000).getUTCMonth() + 1;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: site.name, url: site.url, logo: `${site.url}/icons/icon-512.png` },
      { '@type': 'WebSite', name: site.name, url: site.url, potentialAction: { '@type': 'SearchAction', target: `${site.url}/search?where={search_term_string}`, 'query-input': 'required name=search_term_string' } },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero now={now} force={force} />
      <ExploreMarkets />
      <ExperienceMosaic />
      <section aria-labelledby="seasons-title" className="on-dark section bg-forest-900 text-ivory-50">
        <div className="wrap">
          <SectionHead id="seasons-title" tone="dark" eyebrow="Where to be, when" title={`Best right now, *and every month after*.`} intro={`It’s ${new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'Africa/Nairobi' }).format(now)} in East Africa. Here’s what’s at its best — pick another month to plan ahead.`} />
          <div className="mt-14"><SeasonsTeaser initialMonth={eatMonth} /></div>
        </div>
      </section>
      <Listings />
      <Celebrate />
      <ExpertsPreview />
      <JourneySection />
      <MomentsSection />
      <Stories />
      <TrustAndResponsibility />
      <PartnerInvite />
      <Newsletter />
    </>
  );
}
