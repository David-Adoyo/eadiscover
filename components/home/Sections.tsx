import Link from 'next/link';
import { Photo } from '@/components/ui/Photo';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHead } from '@/components/ui/SectionHead';
import { Emph } from '@/components/ui/WordReveal';
import { InterestForm } from '@/components/forms/InterestForm';
import { occasions, sampleRoute, stories } from '@/lib/data';
import { JourneyMap } from './JourneyMap';

export function Celebrate() {
  return (
    <section aria-labelledby="celebrate-title" className="section bg-sand-100">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div data-reveal className="relative lg:col-span-7">
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[4px] bg-sand-200 lg:aspect-[4/3.6]">
            <Photo id="celebrations" sizes="(min-width:1024px) 80vw, 140vw" position="85% 100%" className="origin-bottom-right scale-[1.4]" />
          </div>
          <p className="mt-3 text-[0.8125rem] text-stone-600">Breakfast laid out on open grassland.</p>
        </div>
        <div className="lg:col-span-5">
          <p data-reveal className="eyebrow flex items-center gap-3 text-ochre-700"><span className="h-px w-8 bg-ochre-700" aria-hidden />Celebrate differently</p>
          <h2 id="celebrate-title" data-reveal style={{ ['--i' as string]: 1 }} className="display mt-5 text-display-lg text-forest-900"><Emph text="Mark the moment *somewhere that matters*." /></h2>
          <p data-reveal style={{ ['--i' as string]: 2 }} className="mt-6 max-w-md text-lead text-stone-600">A private dinner on the plains, vows on a quiet beach, a birthday at the top of a mountain. Tell us the occasion and we’ll shape the setting with local hosts.</p>
          <ul className="mt-10 border-t border-forest-900/12">
            {occasions.map((o, i) => (
              <li key={o} data-reveal style={{ ['--i' as string]: i }} className="border-b border-forest-900/12">
                <Link href={`/celebrations?occasion=${encodeURIComponent(o.toLowerCase())}`} className="group flex min-h-16 items-center justify-between gap-4 py-3">
                  <span className="display text-[1.75rem] leading-none text-forest-900 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out-premium)] group-hover:translate-x-2">{o}</span>
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-ochre-700 opacity-60 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/celebrations" arrow className="mt-10">Plan a celebration</ButtonLink>
        </div>
      </div>
    </section>
  );
}

const expertFields: { region: string; speciality: string; langs: string; image: 'xpBalloon' | 'uganda' | 'xpStoneTown' }[] = [
  { image: 'xpBalloon', region: 'Maasai Mara, Kenya', speciality: 'Big-cat behaviour and photography', langs: 'English · Kiswahili · Maa' },
  { image: 'uganda', region: 'Bwindi, Uganda', speciality: 'Gorilla trekking and forest birds', langs: 'English · Rukiga' },
  { image: 'xpStoneTown', region: 'Stone Town, Zanzibar', speciality: 'Swahili architecture and food', langs: 'English · Kiswahili' },
];

export function ExpertsPreview() {
  return (
    <section aria-labelledby="experts-title" className="section">
      <div className="wrap">
        <SectionHead id="experts-title" eyebrow="Meet the local experts" title="The guide *is the journey*." intro="Guides, trackers, skippers and hosts who have spent their lives in these places. We’re onboarding our first partners now — this is a preview of how they’ll appear." link={{ href: '/partners', label: 'Are you a guide? Apply' }} />
        <ul tabIndex={0} aria-label="Preview of expert profiles" className="snap-row -mx-[var(--gutter)] mt-14 auto-cols-[80%] gap-4 px-[var(--gutter)] scroll-px-[var(--gutter)] md:mx-0 md:grid md:auto-cols-auto md:grid-flow-row md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {expertFields.map((e, i) => (
            <li key={e.region} data-reveal style={{ ['--i' as string]: i }} className={i === 1 ? 'md:mt-16' : ''}>
              <article className="relative" aria-label={`Preview card: expert in ${e.region}`}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-forest-900">
                  <div className="absolute inset-0 opacity-60 grayscale-[35%]"><Photo id={e.image} sizes="(min-width:768px) 31vw, 100vw" alt="" /></div>
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/30 to-forest-950/10" />
                  <Badge tone="glass" className="absolute left-3 top-3">Preview</Badge>
                  <div className="absolute inset-x-6 bottom-6 text-ivory-50">
                    <span className="grid h-14 w-14 place-items-center rounded-full border border-ivory-50/50"><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8c.9-3.4 4-5.5 7.5-5.5s6.6 2.1 7.5 5.5" /></svg></span>
                    <p className="mt-3 text-[0.8125rem] text-ivory-50/85">Their portrait appears here, with their consent.</p>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="display text-[1.625rem] leading-none text-forest-900">Name of expert</p>
                  <dl className="mt-3 space-y-1 text-[0.875rem]">
                    <div className="flex gap-2"><dt className="text-stone-600">Region</dt><dd>{e.region}</dd></div>
                    <div className="flex gap-2"><dt className="text-stone-600">Speciality</dt><dd>{e.speciality}</dd></div>
                    <div className="flex gap-2"><dt className="text-stone-600">Languages</dt><dd>{e.langs}</dd></div>
                  </dl>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] text-stone-600"><span className="h-1.5 w-1.5 rounded-full border border-stone-600" aria-hidden />Verification status shown here</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function JourneySection() {
  return (
    <section aria-labelledby="journey-title" className="on-dark section relative overflow-hidden bg-forest-900 text-ivory-50">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p data-reveal className="eyebrow flex items-center gap-3 text-ochre-500"><span className="h-px w-8 bg-ochre-500" aria-hidden />Plan a multi-country journey</p>
          <h2 id="journey-title" data-reveal style={{ ['--i' as string]: 1 }} className="display mt-5 text-display-lg"><Emph text="Now it’s *your* route." /></h2>
          <p data-reveal style={{ ['--i' as string]: 2 }} className="mt-6 text-lead text-ivory-50/80">Gorillas in the morning mist, the Mara in migration season, a slow week on the coast. Join them up in one journey, with one team looking after every handover.</p>
          <ol data-reveal style={{ ['--i' as string]: 3 }} className="mt-8 space-y-2 text-[0.9375rem]">
            {sampleRoute.map((s, i) => (
              <li key={s.name} className="flex items-baseline gap-4"><span className="w-6 text-[0.75rem] tabular-nums text-ochre-500">0{i + 1}</span><span>{s.name}</span><span className="text-ivory-50/55">{s.market}</span></li>
            ))}
          </ol>
          <p className="mt-4 text-[0.8125rem] text-ivory-50/55">Sample route for illustration.</p>
          <ButtonLink href="/plan" variant="ochre" arrow className="mt-8">Start planning</ButtonLink>
        </div>
        <div className="lg:col-span-8"><JourneyMap /></div>
      </div>
    </section>
  );
}

export function Stories() {
  const [lead, ...rest] = stories;
  if (!lead) return null;
  return (
    <section aria-labelledby="stories-title" className="section">
      <div className="wrap">
        <SectionHead id="stories-title" eyebrow="Stories" title="Read before *you go*." intro="Field guides and essays from the region. These pieces are drafts in review and are marked as such." link={{ href: '/stories', label: 'All stories' }} />
        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <Link href={`/stories/${lead.slug}`} data-reveal className="group lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-sand-200">
              <Photo id={lead.image} sizes="(min-width:1024px) 56vw, 100vw" className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.035]" />
              <Badge tone="glass" className="absolute left-3 top-3">Draft</Badge>
            </div>
            <p className="eyebrow mt-6 text-ochre-700">{lead.kicker}</p>
            <h3 className="display mt-3 max-w-[22ch] text-display-sm text-forest-900"><span className="link-underline">{lead.title}</span></h3>
            <p className="mt-3 max-w-xl text-stone-600">{lead.dek}</p>
          </Link>
          <div className="grid content-start gap-8 lg:col-span-5">
            {rest.map((s, i) => (
              <Link key={s.slug} href={`/stories/${s.slug}`} data-reveal style={{ ['--i' as string]: i + 1 }} className="group grid grid-cols-5 gap-5 border-t border-forest-900/12 pt-8 first:border-0 first:pt-0">
                <div className="relative col-span-2 aspect-[4/5] overflow-hidden rounded-[4px] bg-sand-200">
                  <Photo id={s.image} sizes="(min-width:1024px) 16vw, 40vw" className="transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out-premium)] group-hover:scale-[1.04]" />
                </div>
                <div className="col-span-3 self-center">
                  <p className="flex items-center gap-2"><span className="eyebrow text-ochre-700">{s.kicker}</span><Badge tone="outline">Draft</Badge></p>
                  <h3 className="display mt-3 text-[1.75rem] leading-[1.1] text-forest-900"><span className="link-underline">{s.title}</span></h3>
                  <p className="mt-2 text-[0.9375rem] text-stone-600">{s.dek}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const promises = [
  { t: 'Labels you can trust', d: 'Anything that is a sample, a draft or a preview says so. When an experience is real, the badge goes away.' },
  { t: 'Verification, precisely', d: 'We show exactly what has been checked and when — “ID verified”, “Licence checked” — and only when a record exists.' },
  { t: 'No invented numbers', d: 'No made-up reviews, ratings or traveller counts. Reviews will come only from completed trips.' },
  { t: 'Enquiries first, payment later', d: 'Online booking and payment aren’t live yet. For now, every plan starts as a conversation.' },
];

export function TrustAndResponsibility() {
  return (
    <section aria-labelledby="trust-title" className="section bg-ivory-50">
      <div className="wrap grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead id="trust-title" eyebrow="Travel with confidence" title="Honest *from the first click*." />
          <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {promises.map((p, i) => (
              <li key={p.t} data-reveal style={{ ['--i' as string]: i }} className="border-t border-forest-900/15 pt-5">
                <span className="text-[0.75rem] font-semibold tabular-nums tracking-[0.14em] text-ochre-700">0{i + 1}</span>
                <h3 className="mt-2 text-[1.125rem] font-semibold text-forest-900">{p.t}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone-600">{p.d}</p>
              </li>
            ))}
          </ol>
          <ButtonLink href="/trust" variant="secondary" arrow className="mt-12">How trust works here</ButtonLink>
        </div>
        <aside aria-labelledby="responsible-title" data-reveal className="relative self-start overflow-hidden rounded-[4px] bg-sand-200 p-8 md:p-10 lg:col-span-5 lg:mt-24">
          <p className="eyebrow text-ochre-700">Responsible travel</p>
          <h2 id="responsible-title" className="display mt-4 text-display-sm text-forest-900"><Emph text="Leave places *better known, not worn out*." /></h2>
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-charcoal-900">We work with local guides and hosts so more of what you spend stays where you travel. We don’t show baited, captive or handled wildlife, and we don’t treat people as scenery.</p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-stone-600">Our specific, measurable commitments are being agreed with our first partners. We’ll publish them here when they’re ready — not before.</p>
          <Link href="/responsible-travel" className="group/btn mt-6 inline-flex min-h-11 items-center gap-2 font-medium text-forest-900"><span className="link-underline">Our approach</span><svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" aria-hidden><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></Link>
        </aside>
      </div>
    </section>
  );
}

export function PartnerInvite() {
  return (
    <section aria-labelledby="partner-title" className="on-dark relative isolate overflow-hidden bg-forest-950 text-ivory-50">
      <div className="absolute inset-0 -z-10 opacity-80"><Photo id="zebras" sizes="100vw" alt="" position="70% 60%" /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-950 via-forest-950/80 to-forest-950/10" />
      <div className="wrap section grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p data-reveal className="eyebrow flex items-center gap-3 text-ochre-500"><span className="h-px w-8 bg-ochre-500" aria-hidden />For guides, camps and operators</p>
          <h2 id="partner-title" data-reveal style={{ ['--i' as string]: 1 }} className="display mt-5 text-display-lg"><Emph text="You know this land. *Let the world find you.*" /></h2>
          <p data-reveal style={{ ['--i' as string]: 2 }} className="mt-6 max-w-lg text-lead text-ivory-50/80">We’re inviting a first group of independent guides, lodges and operators across Kenya, Tanzania, Zanzibar, Uganda and Rwanda.</p>
          <ButtonLink href="/partners" variant="ochre" arrow className="mt-10">Become a partner</ButtonLink>
        </div>
        <ul className="grid gap-px self-end overflow-hidden rounded-[4px] bg-ivory-50/12 sm:grid-cols-2 lg:col-span-6">
          {[
            ['A profile worthy of your work', 'Editorial pages with your portrait, story and verified credentials.'],
            ['Travellers who want depth', 'People looking for expertise, not the cheapest seat in a minibus.'],
            ['Clear terms', 'Commission and payout terms in writing before you list anything.'],
            ['You stay in control', 'Your prices, your availability, your policies.'],
          ].map(([t, d], i) => (
            <li key={t} data-reveal style={{ ['--i' as string]: i }} className="bg-forest-950/80 p-6 backdrop-blur-sm md:p-7">
              <h3 className="font-semibold text-ivory-50">{t}</h3>
              <p className="mt-2 text-[0.9375rem] text-ivory-50/70">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Newsletter() {
  return (
    <section aria-labelledby="news-title" className="section">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12">
        <div data-reveal className="relative hidden aspect-[4/5] overflow-hidden rounded-[4px] bg-sand-200 lg:col-span-4 lg:block">
          <Photo id="mistyHills" sizes="30vw" alt="" />
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p data-reveal className="eyebrow flex items-center gap-3 text-ochre-700"><span className="h-px w-8 bg-ochre-700" aria-hidden />The letter</p>
          <h2 id="news-title" data-reveal style={{ ['--i' as string]: 1 }} className="display mt-5 text-display-lg text-forest-900"><Emph text="One good letter, *when the seasons turn*." /></h2>
          <p data-reveal style={{ ['--i' as string]: 2 }} className="mt-6 max-w-lg text-lead text-stone-600">Where to be next month, new journeys from our local experts, and nothing you didn’t ask for. At most once a month.</p>
          <div data-reveal style={{ ['--i' as string]: 3 }} className="mt-10 max-w-lg">
            <InterestForm kind="newsletter" topic="homepage-newsletter" cta="Subscribe" consentLabel="Send me the East Africa Discover letter. I can unsubscribe with one click." />
          </div>
        </div>
      </div>
    </section>
  );
}
