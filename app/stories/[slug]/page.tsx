import { JsonLd, abs, pageMeta } from '@/lib/seo';
import { img } from '@/lib/images.generated';
import { site } from '@/config/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CinemaHero } from '@/components/guide/CinemaHero';
import { Body } from '@/components/legal/LegalDocView';
import { stories } from '@/lib/data';
import { storyBodyBySlug } from '@/lib/storyContent';

export const dynamicParams = false;
export function generateStaticParams() { return stories.filter((s) => s.status === 'published').map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = stories.find((x) => x.slug === slug);
  return s ? pageMeta({ title: s.title, description: s.dek, path: `/stories/${s.slug}`, image: s.image, type: 'article' }) : {};
}

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = stories.find((x) => x.slug === slug);
  const b = storyBodyBySlug(slug);
  if (!s || !b) notFound();
  const others = stories.filter((x) => x.slug !== slug && x.status === 'published');
  const iso = new Date(b.published + ' UTC').toISOString().slice(0, 10);
  const article = {
    '@context': 'https://schema.org', '@type': 'Article', headline: s.title, description: s.dek, image: [abs(img[s.image].src)],
    datePublished: iso, dateModified: iso, author: { '@type': 'Organization', name: b.byline, url: site.url },
    publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: abs('/icons/icon-512.png') } },
    mainEntityOfPage: abs(`/stories/${s.slug}`), inLanguage: 'en-GB',
  };
  return (
    <>
      <JsonLd data={article} />
      <CinemaHero id="story-title" title={s.title} lede={s.dek} image={s.image} eyebrow={`${s.kicker} · ${b.minutes} min read`} crumbs={[{ label: 'Home', href: '/' }, { label: 'Stories', href: '/stories' }, { label: s.kicker }]} />
      <article className="wrap py-[clamp(3.5rem,9vw,7rem)]">
        <div className="mx-auto max-w-[44rem]">
          <p className="caps border-b border-forest-900/10 pb-5 text-[0.6875rem] tracking-[0.14em] text-stone-600">By {b.byline} · {b.published}</p>
          {b.sections.map((sec, i) => (
            <section key={i} className="mt-10">
              {sec.h && <h2 className="mb-4 text-[1.5rem] font-semibold leading-tight text-forest-900 md:text-[1.75rem]">{sec.h}</h2>}
              <div className={i === 0 ? '[&_p:first-child]:text-[1.25rem] [&_p:first-child]:leading-[1.6]' : ''}><Body lines={sec.body} /></div>
            </section>
          ))}
          {b.sources.length > 0 && (
            <aside aria-labelledby="src-h" className="mt-14 border-t border-forest-900/10 pt-6">
              <h2 id="src-h" className="caps text-[0.6875rem] tracking-[0.14em] text-stone-600">Sources</h2>
              <ul className="mt-3 space-y-1.5 text-[0.9375rem]">{b.sources.map((x) => <li key={x.url}><a href={x.url} rel="noopener" className="link-underline text-forest-900">{x.label}</a></li>)}</ul>
              <p className="mt-3 text-[0.875rem] text-stone-600">Seasons vary from year to year. Treat any month as a likelihood, not a guarantee.</p>
            </aside>
          )}
          <nav aria-label="Keep planning" className="mt-12 rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8">
            <p className="caps text-[0.6875rem] tracking-[0.14em] text-ochre-700">Keep planning</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">{b.related.map((r) => <li key={r.href}><Link href={r.href} className="link-underline inline-flex min-h-11 items-center font-medium text-forest-900">{r.label} →</Link></li>)}</ul>
          </nav>
        </div>
      </article>
      {others.length > 0 && (
        <section aria-labelledby="more-h" className="section bg-sand-100">
          <div className="wrap">
            <h2 id="more-h" className="display text-display-sm text-forest-900">More <em className="text-ochre-700">stories</em></h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">{others.map((o) => <li key={o.slug} className="border-t border-forest-900/15 pt-5"><Link href={`/stories/${o.slug}`} className="group block"><p className="caps text-[0.6875rem] tracking-[0.16em] text-ochre-700">{o.kicker}</p><h3 className="mt-2 text-[1.25rem] font-semibold text-forest-900 group-hover:underline">{o.title}</h3><p className="mt-1 text-stone-600">{o.dek}</p></Link></li>)}</ul>
          </div>
        </section>
      )}
    </>
  );
}
