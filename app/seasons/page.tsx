import type { Metadata } from 'next';
import { SeasonsExplorer } from '@/components/guide/SeasonsExplorer';
import { WordReveal } from '@/components/ui/WordReveal';
import { guides } from '@/lib/guides';
import { seasonPicks } from '@/lib/data';

export const metadata: Metadata = {
  title: 'When to go to East Africa, month by month',
  description: 'Dry seasons, rains and the moments worth planning around across Kenya, Tanzania, Zanzibar, Uganda and Rwanda, month by month, with sources.',
  alternates: { canonical: '/seasons' },
};

export default function SeasonsPage() {
  const g = guides.map((x) => ({ slug: x.slug, name: x.name, flagLabel: x.flagLabel, months: x.months.map((m) => ({ kind: m.kind, note: m.note, flag: m.flag })) }));
  const sources = [...new Map(guides.flatMap((x) => x.monthSources.map((k) => x.sources[k]!)).map((s) => [s.url, s])).values()];
  return (
    <>
      <section aria-labelledby="seasons-title" className="pt-[var(--header-h)]">
        <div className="wrap pb-10 pt-[clamp(1.5rem,5svh,3.5rem)] text-center">
          <p className="text-[0.9375rem] font-medium text-ochre-700">Seasons</p>
          <WordReveal id="seasons-title" text="Where to be, *when*" className="display mx-auto mt-3 max-w-[14ch] text-display-xl text-forest-900" />
          <p className="mx-auto mt-5 max-w-[50ch] text-lead text-stone-600">Choose a month to see what every country is like, and what is worth planning around. The coloured bars on each month show the five places at a glance.</p>
          <ul className="mt-6 inline-flex flex-wrap justify-center gap-4 text-[0.875rem] text-forest-900" aria-label="Key">
            <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-ochre-200" />Dry season</li>
            <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-300" />Long rains</li>
            <li className="inline-flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-full bg-forest-200" />Short rains</li>
          </ul>
        </div>
      </section>
      <section aria-label="Month by month" className="wrap pb-16">
        <SeasonsExplorer guides={g} picks={seasonPicks} />
      </section>
      <section aria-labelledby="seasons-src" className="wrap pb-14">
        <h2 id="seasons-src" className="text-[0.9375rem] font-semibold text-forest-900">Sources</h2>
        <p className="mt-1 text-[0.8125rem] text-stone-600">Seasons vary from year to year and between regions within each country. Bars show Kenya, Tanzania, Zanzibar, Uganda and Rwanda, in that order.</p>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-[0.8125rem] sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank" className="link-underline text-stone-600 hover:text-forest-900">{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}
        </ul>
      </section>
    </>
  );
}
