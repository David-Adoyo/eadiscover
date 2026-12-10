import type { Metadata } from 'next';
import Link from 'next/link';
import { TripCard } from '@/components/listing/TripCard';
import { CategoryGrid } from '@/components/pages/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { fieldCls, labelCls } from '@/components/account/fields';
import { findTrips, type TripFilter } from '@/lib/trips';
import { MARKETS, PRODUCT_TYPES } from '@/lib/partner';
import { placeIndex, placeByKey } from '@/lib/guides/placeIndex';
import { getRates } from '@/lib/fx';
import { CurrencyPicker, FxNote, FxRates } from '@/components/fx/Fx';

export const metadata: Metadata = {
  title: 'Safaris, journeys and experiences',
  description: 'Trips run by verified local partners across Kenya, Tanzania, Zanzibar, Uganda and Rwanda, with their route and prices.',
  alternates: { canonical: '/experiences' },
};

const LENGTHS = [['short', '1–3 days'], ['week', '4–7 days'], ['long', '8 days or more']] as const;
const pick = <T extends string>(v: string | undefined, ok: readonly T[]) => (v && (ok as readonly string[]).includes(v) ? (v as T) : undefined);

export default async function Experiences({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f: TripFilter = {
    market: pick(sp.country, MARKETS.map(([k]) => k)),
    place: placeByKey(sp.place)?.key,
    type: pick(sp.type, PRODUCT_TYPES.map(([k]) => k)),
    length: pick(sp.length, LENGTHS.map(([k]) => k)),
  };
  if (f.place && !f.market) f.market = placeByKey(f.place)!.market;
  const [trips, rates] = await Promise.all([findTrips(f), getRates()]);
  const filtered = Object.values(f).some(Boolean);
  const countries = [...new Set(placeIndex.map((p) => p.country))];
  return (
    <div className="pt-[var(--header-h)]">
      <div className="wrap pb-20 pt-[clamp(1.5rem,5svh,3rem)]">
        <p className="text-[0.9375rem] font-medium text-ochre-700">Experiences</p>
        <h1 className="display mt-2 text-display-lg text-forest-900">Trips by people who <em className="text-ochre-700">live here</em></h1>
        <p className="mt-4 max-w-[60ch] text-[1.125rem] leading-relaxed text-stone-600">Safaris, journeys and days out run by verified local partners. Each shows its route, where you stay and what it costs.</p>

        <form method="get" className="mt-8 grid gap-3 rounded-[var(--radius-panel)] bg-sand-100 p-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto] lg:items-end">
          <div><label htmlFor="fc" className={labelCls}>Country</label><select id="fc" name="country" defaultValue={f.market ?? ''} className={fieldCls}><option value="">Anywhere</option>{MARKETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div><label htmlFor="fp" className={labelCls}>Visiting</label><select id="fp" name="place" defaultValue={f.place ?? ''} className={fieldCls}><option value="">Any destination</option>{countries.map((c) => <optgroup key={c} label={c}>{placeIndex.filter((p) => p.country === c).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</optgroup>)}</select></div>
          <div><label htmlFor="ft" className={labelCls}>Type</label><select id="ft" name="type" defaultValue={f.type ?? ''} className={fieldCls}><option value="">Any type</option>{PRODUCT_TYPES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div><label htmlFor="fl" className={labelCls}>Length</label><select id="fl" name="length" defaultValue={f.length ?? ''} className={fieldCls}><option value="">Any length</option>{LENGTHS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          <div className="flex gap-2"><button className="press min-h-12 rounded-full bg-forest-900 px-6 font-medium text-ivory-50">Show trips</button>{filtered && <Link href="/experiences" className="press grid min-h-12 place-items-center rounded-full px-4 font-medium text-forest-900 hover:bg-sand-200">Clear</Link>}</div>
        </form>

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
            <div className="mt-2 rounded-[var(--radius-panel)] bg-sand-100 p-8">
              <h3 className="text-[1.375rem] font-semibold text-forest-900">{filtered ? 'No trips match yet' : 'The first trips are on their way'}</h3>
              <p className="mt-2 max-w-[56ch] text-charcoal-900">We list trips only from local partners we have verified, so this fills up one partner at a time. Tell us what you’re after and we’ll plan it with you meanwhile.</p>
              <div className="mt-5 flex flex-wrap gap-3"><ButtonLink href="/plan" arrow>Plan a journey</ButtonLink><ButtonLink href="/partners" variant="secondary">Run safaris? Partner with us</ButtonLink></div>
            </div>
          )}
        </section>

        <section aria-labelledby="cats" className="mt-20">
          <h2 id="cats" className="display text-display-md text-forest-900">Browse by <em className="text-ochre-700">feeling</em></h2>
          <div className="mt-8"><CategoryGrid /></div>
        </section>
      </div>
    </div>
  );
}
