import type { Metadata } from 'next';
import Link from 'next/link';
import { PageIntro } from '@/components/help/Accordion';
import { Points, Split } from '@/components/pages/Editorial';
import { ButtonLink } from '@/components/ui/Button';
import { supabasePublic } from '@/lib/supabase/public';
import { KINDS, MARKETS } from '@/lib/partner';
import { verificationChecks } from '@/lib/help';

export const metadata: Metadata = {
  title: 'Local experts',
  description: 'The verified guides, safari companies, lodges and hosts who run trips on East Africa Discover, and how each one is checked before they can publish.',
  alternates: { canonical: '/experts' },
};
export const revalidate = 300;

type Expert = { name: string; kind: string; market: string; base_place: string | null; bio: string | null; website: string | null; verified_at: string | null };

async function experts(): Promise<Expert[]> {
  const db = supabasePublic();
  if (!db) return [];
  const { data } = await db.from('partners').select('name, kind, market, base_place, bio, website, verified_at')
    .eq('status', 'verified').eq('is_demo', false).is('deleted_at', null).order('verified_at', { ascending: true }).limit(200);
  return (data ?? []) as Expert[];
}

const label = (list: readonly (readonly [string, string])[], k: string) => list.find(([v]) => v === k)?.[1] ?? k;
const date = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
const safeUrl = (u: string | null) => (u && /^https?:\/\//.test(u) ? u : null);

const kinds: [string, string][] = [
  ['Guides', 'Licensed safari, mountain and walking guides who lead trips themselves.'],
  ['Safari and tour companies', 'Locally registered operators who plan and run multi-day journeys.'],
  ['Lodges and camps', 'Places to stay that also guide, host and cook for their guests.'],
  ['Hosts and skippers', 'Homestays, cultural hosts and dhow and boat skippers on the coast and lakes.'],
];

export default async function Experts() {
  const list = await experts();
  return (
    <>
      <PageIntro eyebrow="Local experts" title={<>The people who <em>know it</em></>} lede="Guides, safari companies, lodges, hosts and skippers based in the places they show you. Each one is verified by our team before they can publish a trip." />

      <section aria-labelledby="list-h" className="pb-[clamp(4rem,10vw,8rem)]">
        <div className="wrap">
          <h2 id="list-h" className="sr-only">Verified experts</h2>
          {list.length > 0 ? (
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {list.map((e) => (
                <li key={e.name} className="flex flex-col rounded-[var(--radius-card)] bg-sand-100 p-6">
                  <p className="caps text-[0.625rem] tracking-[0.16em] text-ochre-700">{label(KINDS, e.kind)}</p>
                  <h3 className="mt-2 text-[1.25rem] font-semibold text-forest-900">{e.name}</h3>
                  <p className="mt-1 text-[0.9375rem] text-stone-600">{[e.base_place, label(MARKETS, e.market)].filter(Boolean).join(', ')}</p>
                  {e.bio && <p className="mt-4 line-clamp-4 text-charcoal-900">{e.bio}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-[0.875rem]">
                    {e.verified_at && <span className="inline-flex items-center gap-1.5 text-forest-900"><svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 text-ochre-700" fill="none"><path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Verified {date(e.verified_at)}</span>}
                    {safeUrl(e.website) && <a href={safeUrl(e.website)!} rel="noopener nofollow" target="_blank" className="link-underline font-medium text-forest-900">Website<span className="sr-only"> of {e.name} (opens in a new tab)</span></a>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-[var(--radius-panel)] bg-sand-100 p-8 md:p-12">
              <h3 className="display text-display-sm text-forest-900">The first experts are being verified</h3>
              <p className="mt-3 max-w-[60ch] text-charcoal-900">We only show a profile once a person on our team has checked the business behind it, so this page fills up one expert at a time. We will never fill it with invented profiles.</p>
              <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/plan" arrow>Plan a journey meanwhile</ButtonLink><ButtonLink href="/partners" variant="secondary">Are you a guide? Apply</ButtonLink></div>
            </div>
          )}
        </div>
      </section>

      <Split id="who" title={<>Who you will <em>meet</em></>}>
        <Points items={kinds} />
      </Split>

      <section aria-labelledby="check-h" className="section on-dark bg-forest-900 text-ivory-50">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-ochre-200">Verification</p>
            <h2 id="check-h" className="display mt-3 text-display-md">What we <em className="text-ochre-200">check</em></h2>
            <p className="mt-5 max-w-[44ch] text-ivory-50/80">Every expert’s profile shows the date they were verified. Documents stay private and are never shown to travellers.</p>
            <Link href="/trust#verified" className="link-underline mt-6 inline-flex min-h-11 items-center font-medium text-ivory-50">More on how we verify →</Link>
          </div>
          <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-7">
            {verificationChecks.map(([t, d]) => (
              <li key={t} className="border-t border-ivory-50/20 pt-5"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-[0.9375rem] text-ivory-50/75">{d}</p></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
