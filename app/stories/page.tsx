import { ogImage } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { Photo } from '@/components/ui/Photo';
import { stories } from '@/lib/data';
import { storyBodyBySlug } from '@/lib/storyContent';

export const metadata: Metadata = {
  title: 'Stories',
  description: 'Field guides, essays and journeys from East Africa: reading the Great Migration, the case for the slow safari, and Tanzania’s northern highlands.',
  alternates: { canonical: '/stories' },
  openGraph: { url: '/stories', images: [ogImage('storyMigration')] },
};

export default function Stories() {
  const [lead, ...rest] = stories.filter((s) => s.status === 'published');
  return (
    <>
      <PageIntro eyebrow="Stories" title={<>Stories from <em>the region</em></>} lede="Field guides, essays and journeys to help you plan, written from the same sources as our destination guides." />
      <div className="wrap pb-[clamp(4rem,10vw,8rem)]">
        {lead && (
          <Link href={`/stories/${lead.slug}`} className="group grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="panel relative aspect-[4/3] overflow-hidden bg-sand-200 lg:col-span-8 lg:aspect-[16/10]"><Photo id={lead.image} sizes="(min-width:1024px) 66vw, 100vw" className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.03]" /></div>
            <div className="lg:col-span-4">
              <p className="caps text-[0.6875rem] tracking-[0.16em] text-ochre-700">{lead.kicker} · {storyBodyBySlug(lead.slug)?.minutes} min read</p>
              <h2 className="display mt-3 text-display-md text-forest-900">{lead.title}</h2>
              <p className="mt-4 text-[1.0625rem] text-stone-600">{lead.dek}</p>
              <span className="link-underline mt-5 inline-flex min-h-11 items-center font-medium text-forest-900">Read the story →</span>
            </div>
          </Link>
        )}
        <ul className="mt-16 grid gap-10 md:grid-cols-2">
          {rest.map((s) => (
            <li key={s.slug}>
              <Link href={`/stories/${s.slug}`} className="group block">
                <div className="panel relative aspect-[4/3] overflow-hidden bg-sand-200"><Photo id={s.image} sizes="(min-width:768px) 50vw, 100vw" className="transition-transform duration-[1200ms] ease-[var(--ease-out-premium)] group-hover:scale-[1.03]" /></div>
                <p className="caps mt-5 text-[0.6875rem] tracking-[0.16em] text-ochre-700">{s.kicker} · {storyBodyBySlug(s.slug)?.minutes} min read</p>
                <h2 className="mt-2 text-[1.5rem] font-semibold leading-tight text-forest-900">{s.title}</h2>
                <p className="mt-2 text-stone-600">{s.dek}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
