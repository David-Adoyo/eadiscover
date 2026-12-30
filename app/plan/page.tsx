import { journeyBySlug } from '@/lib/journeys';
import type { Metadata } from 'next';
import { PlanForm } from '@/components/forms/PlanForm';
import { WordReveal } from '@/components/ui/WordReveal';
import { Photo } from '@/components/ui/Photo';
import { categories, markets } from '@/lib/data';
import { supabasePublic } from '@/lib/supabase/public';

export const metadata: Metadata = {
  title: 'Plan your journey',
  description: 'Tell us where you’re drawn to and when. A person who knows East Africa replies with ideas for the route, the season and where to stay.',
  alternates: { canonical: '/plan' },
};

const steps = [
  { t: 'You tell us', b: 'Where you’re drawn to, when you can travel and what matters to you.' },
  { t: 'A person replies', b: 'Someone who knows the region writes back with ideas for the route and the season.' },
  { t: 'You decide', b: 'Nothing is booked until you are happy with the plan.' },
];

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ market?: string; place?: string; journey?: string; partner?: string }> }) {
  const sp = await searchParams;
  const m = markets.find((x) => x.slug === sp.market);
  const place = m?.topDestinations.find((d) => d.slug === sp.place);
  const j = journeyBySlug(sp.journey);
  const db = sp.partner && /^[a-z0-9-]{2,80}$/.test(sp.partner) ? supabasePublic() : null;
  const partner = db ? (await db.from('partners').select('name, slug').eq('slug', sp.partner!).eq('status', 'verified').eq('is_demo', false).maybeSingle()).data as { name: string; slug: string } | null : null;
  const preset = j ? { markets: j.markets, interests: j.interests, message: `I’m interested in the “${j.title.replace(/\*/g, '')}” journey.`, label: j.title.replace(/\*/g, '') }
    : partner ? { markets: [], interests: [], message: `I’d like to plan a trip with ${partner.name}.`, label: `a trip with ${partner.name}` }
    : sp.journey === 'gorillas' ? { markets: ['uganda', 'rwanda'], interests: ['Wildlife'], message: 'I’d like to plan a gorilla trek.', label: 'a gorilla trek' }
    : sp.journey === 'coast' ? { markets: ['zanzibar'], interests: ['Beaches & water'], message: 'I’d like time on the coast.', label: 'time on the coast' }
    : sp.journey === 'celebration' ? { markets: [], interests: ['Celebrations'], message: 'We’re celebrating: ', label: 'a celebration' }
    : undefined;
  return (
    <section aria-labelledby="plan-title" className="pt-[var(--header-h)]">
      <div className="wrap grid gap-12 pb-20 pt-[clamp(1.5rem,5svh,3.5rem)] lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="text-[0.9375rem] font-medium text-ochre-700">Plan your journey</p>
            <WordReveal id="plan-title" text="Start with *a conversation*" className="display mt-3 text-display-lg text-forest-900" />
            <p className="mt-5 max-w-[40ch] text-lead text-stone-600">{place ? `You’re starting from ${place.name}, ${m!.label}. ` : preset ? `You’re starting from ${preset.label}. ` : ''}Answer what you can; skip what you can’t. There’s no wrong answer.</p>
            <ol className="mt-8 grid gap-3">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-4 rounded-[var(--radius-card)] bg-sand-100 p-4">
                  <span aria-hidden className="display text-[1.75rem] leading-none text-ochre-700">{i + 1}</span>
                  <span><span className="block font-semibold text-forest-900">{s.t}</span><span className="text-[0.9375rem] text-charcoal-900">{s.b}</span></span>
                </li>
              ))}
            </ol>
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] lg:block"><Photo id={place?.image ?? m?.image ?? 'safari'} sizes="30vw" /></div>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <PlanForm
            markets={markets.map((x) => ({ value: x.slug, label: x.label }))}
            interests={categories.map((c) => ({ value: c.slug, label: c.name }))}
            initialMarket={m?.slug}
            initialPlace={place ? `${m!.slug}/${place.slug}` : undefined}
            initialMarkets={preset?.markets}
            initialInterests={preset?.interests}
            initialMessage={preset?.message}
            partner={partner ?? undefined}
          />
        </div>
      </div>
    </section>
  );
}
