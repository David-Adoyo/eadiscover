import type { Metadata } from 'next';
import Link from 'next/link';
import { TripCard } from '@/components/listing/TripCard';
import { CategoryGrid } from '@/components/pages/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { TripFilters } from '@/components/listing/TripFilters';
import { findTrips, type TripFilter } from '@/lib/trips';
import { MARKETS, PRODUCT_TYPES } from '@/lib/partner';
import { placeIndex, placeByKey } from '@/lib/guides/placeIndex';
import { getRates } from '@/lib/fx';
import { CurrencyPicker, FxNote, FxRates } from '@/components/fx/Fx';
import { BUDGETS, fromPriceInBand, type BudgetKey } from '@/lib/match';
import { convert } from '@/lib/fxMath';
import { SORTS, matches, sortRows, type SortKey } from '@/lib/tripSearch';
import { TYPE_FIELDS } from '@/lib/listingDetails';

export const metadata: Metadata = {
  title: 'Safaris, journeys and experiences',
  description: 'Trips run by verified local partners across Kenya, Tanzania, Zanzibar, Uganda and Rwanda, with their route and prices.',
  alternates: { canonical: '/experiences' },
};

const LENGTHS = [['short', '1–3 days'], ['week', '4–7 days'], ['long', '8 days or more']] as const;
const GROUPS = [['private', 'Private'], ['group', 'Shared group']] as const;
const MONTH_OPTS = ['January','February','March','April','May','June','July','August','September','October','November','December'].map((m, i) => [String(i + 1), m] as [string, string]);
const PEOPLE = Array.from({ length: 12 }, (_, i) => [String(i + 1), i ? `${i + 1} travellers` : '1 traveller'] as [string, string]);
const STAYS = (TYPE_FIELDS.stay?.find((d) => d.key === 'stay_kind')?.options ?? []) as [string, string][];
const pick = <T extends string>(v: string | undefined, ok: readonly T[]) => (v && (ok as readonly string[]).includes(v) ? (v as T) : undefined);

export default async function Experiences({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f: TripFilter = {
    market: pick(sp.country, MARKETS.map(([k]) => k)),
    place: placeByKey(sp.place)?.key,
    type: pick(sp.type, PRODUCT_TYPES.map(([k]) => k)),
    length: pick(sp.length, LENGTHS.map(([k]) => k)),
    group: pick(sp.group, GROUPS.map(([k]) => k)),
  };
  if (f.place && !f.market) f.market = placeByKey(f.place)!.market;
  const budget = pick(sp.budget, BUDGETS.map(([k]) => k)) as BudgetKey | undefined;
  const sort = pick(sp.sort, SORTS.map(([k]) => k)) as SortKey | undefined;
  const month = pick(sp.month, MONTH_OPTS.map(([k]) => k));
  const people = pick(sp.people, PEOPLE.map(([k]) => k));
  const stay = pick(sp.stay, STAYS.map(([k]) => k));
  const sq = { month: month ? Number(month) : null, travellers: people ? Number(people) : null, stay: stay ?? null };
  const [found, rates] = await Promise.all([findTrips(f), getRates()]);
  // Budget is per person in US dollars, compared with each trip's "from" price at today's rates.
  // Month and group size keep only trips the partner actually prices for them (from its price table).
  const kept = found.filter((t) => matches(t, sq) && (!budget || fromPriceInBand(t.fromMinor, t.currency, budget, rates)));
  const trips = sortRows(kept, sort ?? 'recommended', sq, (m, c) => convert(m, c, 'USD', rates));
  const filtered = Object.values(f).some(Boolean) || !!budget || !!month || !!people || !!stay;
  const countries = [...new Set(placeIndex.map((p) => p.country))];
  return (
    <div className="pt-[var(--header-h)]">
      <div className="wrap pt-[clamp(2rem,7svh,5rem)]">
        <p className="text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-ochre-700">Experiences</p>
        <h1 className="display mt-2 text-display-lg text-forest-900">Trips by people who <em className="text-ochre-700">live here</em></h1>
        <p className="mt-4 max-w-[60ch] text-[1.125rem] leading-relaxed text-stone-600">Safaris, journeys and days out run by verified local partners. Each shows its route, where you stay and what it costs.</p>

        <TripFilters active={Object.values(f).filter(Boolean).length + [budget, month, people, stay].filter(Boolean).length} fields={[
          { id: 'fc', name: 'country', label: 'Country', value: f.market ?? '', any: 'Anywhere', groups: [{ options: MARKETS.map(([k, n]) => [k, n] as [string, string]) }] },
          { id: 'fp', name: 'place', label: 'Visiting', value: f.place ?? '', any: 'Any destination', groups: countries.map((c) => ({ label: c, options: placeIndex.filter((p) => p.country === c).map((p) => [p.key, p.name] as [string, string]) })) },
          { id: 'ft', name: 'type', label: 'Type', value: f.type ?? '', any: 'Any type', groups: [{ options: PRODUCT_TYPES.map(([k, n]) => [k, n] as [string, string]) }] },
          { id: 'fl', name: 'length', label: 'Length', value: f.length ?? '', any: 'Any length', groups: [{ options: LENGTHS.map(([k, n]) => [k, n] as [string, string]) }] },
          { id: 'fg', name: 'group', label: 'Private or group', value: f.group ?? '', any: 'Either', groups: [{ options: GROUPS.map(([k, n]) => [k, n] as [string, string]) }] },
          { id: 'fb', name: 'budget', label: 'Budget per person', value: budget ?? '', any: 'Any budget', groups: [{ options: BUDGETS.map(([k, n]) => [k, n] as [string, string]) }] },
          { id: 'fm', name: 'month', label: 'Travelling in', value: month ?? '', any: 'Any month', groups: [{ options: MONTH_OPTS }] },
          { id: 'fn', name: 'people', label: 'Travellers', value: people ?? '', any: 'Any group size', groups: [{ options: PEOPLE }] },
          { id: 'fa', name: 'stay', label: 'Kind of stay', value: stay ?? '', any: 'Any stay', groups: [{ options: STAYS }] },
          { id: 'fs', name: 'sort', label: 'Sort', value: sort ?? '', any: 'Recommended', groups: [{ options: SORTS.map(([k, n]) => [k, n] as [string, string]) }] },
        ]} />

        {(() => {
          // Removable chips for each active filter; each link keeps the other filters.
          const cur: Record<string, string | undefined> = { country: f.market, place: f.place, type: f.type, length: f.length, group: f.group, budget, month, people, stay, sort };
          const name: Record<string, (v: string) => string | undefined> = {
            country: (v) => MARKETS.find(([k]) => k === v)?.[1], place: (v) => placeByKey(v)?.name, type: (v) => PRODUCT_TYPES.find(([k]) => k === v)?.[1],
            length: (v) => LENGTHS.find(([k]) => k === v)?.[1], group: (v) => GROUPS.find(([k]) => k === v)?.[1], budget: (v) => BUDGETS.find(([k]) => k === v)?.[1], month: (v) => MONTH_OPTS.find(([k]) => k === v)?.[1], people: (v) => PEOPLE.find(([k]) => k === v)?.[1], stay: (v) => STAYS.find(([k]) => k === v)?.[1], sort: (v) => SORTS.find(([k]) => k === v)?.[1],
          };
          const chips = Object.entries(cur).filter(([, v]) => v).map(([k, v]) => {
            const rest = new URLSearchParams(Object.entries(cur).filter(([k2, v2]) => k2 !== k && v2 && !(k === 'country' && k2 === 'place')) as [string, string][]);
            return { k, label: name[k]!(v!) ?? v!, href: `/experiences${rest.size ? `?${rest}` : ''}` };
          });
          return chips.length ? (
            <ul aria-label="Active filters" className="mt-5 flex flex-wrap gap-2">
              {chips.map((c) => (
                <li key={c.k}><Link href={c.href} className="press inline-flex min-h-10 items-center gap-2 rounded-full border border-forest-900/20 bg-paper px-4 text-[0.875rem] text-forest-900 hover:border-forest-900" aria-label={`Remove filter: ${c.label}`}>{c.label}<svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></Link></li>
              ))}
            </ul>
          ) : null;
        })()}

        <section aria-labelledby="res" className="mt-10">
          <h2 id="res" className="sr-only">Trips</h2>
          <FxRates rates={rates} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-[0.9375rem] text-stone-600">{trips.length ? `${trips.length} trip${trips.length === 1 ? '' : 's'}` : ''}</p>
            {trips.length > 0 && rates && <CurrencyPicker id="fxe" />}
          </div>
          {trips.length > 0 ? (
            <><ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{trips.map((t) => <TripCard key={t.slug} t={t} />)}</ul><FxNote rates={rates} className="mt-3" /></>
          ) : (
            <div className="mt-2 rounded-[var(--radius-panel)] bg-sand-100 p-8 md:p-12">
              <h3 className="display text-display-sm text-forest-900">{filtered ? 'No trips match yet' : 'The first trips are on their way'}</h3>
              <p className="mt-2 max-w-[56ch] text-charcoal-900">{budget ? 'Nothing in that budget yet. Try a wider range, or tell us your budget and we’ll find a partner who fits. ' : ''}We list trips only from local partners we have verified, so this fills up one partner at a time. Tell us what you’re after and we’ll plan it with you meanwhile.</p>
              <div className="mt-5 flex flex-wrap gap-3"><ButtonLink href="/plan" arrow>Plan a journey</ButtonLink><ButtonLink href="/partners" variant="secondary">Run safaris? Partner with us</ButtonLink></div>
            </div>
          )}
        </section>

      </div>
      <CategoryGrid />
    </div>
  );
}
