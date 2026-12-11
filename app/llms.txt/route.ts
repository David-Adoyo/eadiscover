import { site } from '@/config/site';
import { guides } from '@/lib/guides';
import { placeDetails } from '@/lib/guides/places';
import { stories } from '@/lib/data';
import { experienceGuides } from '@/lib/experienceContent';
import { legalDocs } from '@/lib/legal';
import { journeys } from '@/lib/journeys';

export const dynamic = 'force-static';

/** A plain-text map of the site for AI search and answer engines (llmstxt.org). */
export function GET() {
  const u = (p: string) => `${site.url}${p}`;
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    'Independent destination guides to Kenya, Tanzania, Zanzibar, Uganda and Rwanda, researched from official and specialist sources with the date each rule was checked, plus trips from local partners verified by our team. Commission is taken from the partner’s share; park fees and permits carry none.',
    '',
    '## Country guides',
    ...guides.map((g) => `- [${g.name}](${u(`/destinations/${g.slug}`)}): ${g.seoDesc}`),
    '',
    '## Destination guides',
    ...guides.flatMap((g) => g.places.filter((p) => !p.href && placeDetails[`${g.slug}/${p.slug}`]).map((p) => `- [${p.name}, ${g.name}](${u(`/destinations/${g.slug}/${p.slug}`)}): ${p.line}`)),
    '',
    '## Planning',
    `- [When to go, month by month](${u('/seasons')})`,
    `- [Plan a journey with us](${u('/plan')})`,
    `- [Trips from verified partners](${u('/experiences')})`,
    ...experienceGuides.map((g) => `- [${g.title.replace(/\*/g, '')}](${u(`/experiences/${g.slug}`)}): ${g.lede}`),
    '',
    '## Journeys (routes, not packages)',
    ...journeys.map((j) => `- [${j.title.replace(/\*/g, '')}](${u(`/journeys/${j.slug}`)}): ${j.summary}`),
    `- [Honeymoons and celebrations](${u('/celebrations')})`,
    '',
    '## Stories',
    ...stories.filter((s) => s.status === 'published').map((s) => `- [${s.title}](${u(`/stories/${s.slug}`)}): ${s.dek}`),
    '',
    '## How the site works',
    `- [How we verify partners and handle prices](${u('/trust')})`,
    `- [FAQs](${u('/faqs')})`,
    `- [Responsible travel](${u('/responsible-travel')})`,
    ...legalDocs.map((d) => `- [${d.title}](${u(`/legal/${d.slug}`)})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
