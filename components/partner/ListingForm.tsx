import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { saveListing } from '@/app/partner/actions';
import { categories } from '@/lib/data';
import { placeDetails } from '@/lib/guides/places';
import { MARKETS, PRODUCT_TYPES } from '@/lib/partner';
import { COMMON_FIELDS, RESPONSIBLE_FIELDS, TYPE_FIELDS, type DetailField } from '@/lib/listingDetails';
import { placeIndex } from '@/lib/guides/placeIndex';
import { RouteEditor, type RouteIn } from './RouteEditor';
import { PriceEditor, type TierIn } from './PriceEditor';

export type ListingRow = {
  id?: string; title?: string; summary?: string | null; body?: string | null; product_type?: string; booking_mode?: string; market?: string; category_slug?: string;
  destination_slug?: string | null; duration_label?: string | null; currency?: string; from_price_minor?: number | null; pass_through_minor?: number; pass_through_note?: string | null;
  price_includes?: string | null; cancellation_policy?: string | null; capacity?: number | null;
  itinerary?: RouteIn[]; price_tiers?: TierIn[]; price_excludes?: string | null; departure_point?: string | null;
  details?: Record<string, string | number | string[]> | null;
};
const major = (m?: number | null) => (m == null ? '' : String(m / 100));
const F = ({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) => (
  <div><label htmlFor={id} className={labelCls}>{label}</label>{hint && <p id={`${id}-h`} className="mt-1 text-[0.8125rem] text-stone-600">{hint}</p>}{children}</div>
);


/** One detail input. Type-specific ones carry data-for and are shown by CSS only for that listing type. */
function DetailInput({ f, value, forType }: { f: DetailField; value: unknown; forType?: string }) {
  const id = `d-${forType ?? 'c'}-${f.key}`;
  const v = Array.isArray(value) ? value.join(', ') : value == null ? '' : String(value);
  const input = f.kind === 'choice'
    ? <select id={id} name={`d_${f.key}`} defaultValue={v} className={fieldCls}><option value="">Not stated</option>{f.options!.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
    : f.kind === 'long'
      ? <textarea id={id} name={`d_${f.key}`} rows={2} maxLength={f.max} defaultValue={v} aria-describedby={f.hint ? `${id}-h` : undefined} className={`${fieldCls} py-3`} />
      : <input id={id} name={`d_${f.key}`} type={f.kind === 'number' ? 'number' : 'text'} min={f.kind === 'number' ? 0 : undefined} max={f.kind === 'number' ? 99 : undefined} maxLength={f.max} defaultValue={v} aria-describedby={f.hint ? `${id}-h` : undefined} className={fieldCls} />;
  return <div data-for={forType} className={forType ? 'detail-for' : undefined}><F id={id} label={f.label} hint={f.hint}>{input}</F></div>;
}

/** Create or edit a listing. The price is split into the partner's own services and pass-through costs. */
export function ListingForm({ l = {}, defaultMarket }: { l?: ListingRow; defaultMarket: string }) {
  return (
    <ActionForm action={saveListing} submit={l.id ? 'Save listing' : 'Create draft'}>
      {l.id && <input type="hidden" name="id" value={l.id} />}
      <F id="lt" label="Title"><input id="lt" name="title" required minLength={4} maxLength={140} defaultValue={l.title ?? ''} className={fieldCls} /></F>
      <F id="ls" label="Short summary" hint="One or two sentences shown on cards."><textarea id="ls" name="summary" rows={2} maxLength={400} defaultValue={l.summary ?? ''} aria-describedby="ls-h" className={`${fieldCls} py-3`} /></F>
      <F id="lb" label="Full description"><textarea id="lb" name="body" rows={7} maxLength={8000} defaultValue={l.body ?? ''} className={`${fieldCls} py-3`} /></F>
      <div className="grid gap-4 sm:grid-cols-2">
        <F id="lpt" label="Type"><select id="lpt" name="product_type" defaultValue={l.product_type ?? 'safari'} className={fieldCls}>{PRODUCT_TYPES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></F>
        <F id="lc" label="Category"><select id="lc" name="category_slug" defaultValue={l.category_slug ?? 'safari'} className={fieldCls}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></F>
        <F id="lm" label="Country"><select id="lm" name="market" defaultValue={l.market ?? defaultMarket} className={fieldCls}>{MARKETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></F>
        <F id="ld" label="Main destination (optional)"><select id="ld" name="destination_slug" defaultValue={l.destination_slug ?? ''} className={fieldCls}><option value="">Not tied to one place</option>{Object.keys(placeDetails).map((k) => <option key={k} value={k}>{k.split('/')[1]!.replace(/-/g, ' ')} · {k.split('/')[0]}</option>)}</select></F>
        <F id="ldu" label="Duration"><input id="ldu" name="duration_label" maxLength={60} placeholder="e.g. 4 days, 3 nights" defaultValue={l.duration_label ?? ''} className={fieldCls} /></F>
        <F id="ldp" label="Starts from"><input id="ldp" name="departure_point" maxLength={120} placeholder="e.g. Nairobi (hotel pick-up)" defaultValue={l.departure_point ?? ''} className={fieldCls} /></F>
        <F id="lcap" label="Maximum group size"><input id="lcap" name="capacity" type="number" min={1} max={500} defaultValue={l.capacity ?? ''} className={fieldCls} /></F>
      </div>
      <fieldset className="listing-details grid gap-4 rounded-[var(--radius-card)] bg-paper p-5">
        <legend className="px-1 text-[0.9375rem] font-semibold text-forest-900">Good to know</legend>
        <p className="text-[0.875rem] text-stone-600">Shown on your listing so travellers can check it suits them. Only fill in what applies; extra questions appear for stays, transport, guides and day trips.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(TYPE_FIELDS).flatMap(([t, fs]) => fs.map((f) => <DetailInput key={`${t}-${f.key}`} f={f} forType={t} value={l.product_type === t ? l.details?.[f.key] : undefined} />))}
          {COMMON_FIELDS.map((f) => <DetailInput key={f.key} f={f} value={l.details?.[f.key]} />)}
        </div>
      </fieldset>
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] border border-forest-900/10 p-5">
        <legend className="px-1 text-[0.9375rem] font-semibold text-forest-900">Responsible travel</legend>
        <p className="text-[0.875rem] text-stone-600">Describe what you actually do. It appears on your listing as your own statement, never as our certification. Only name a certificate you currently hold: we may ask to see it.</p>
        <div className="grid gap-4 sm:grid-cols-2">{RESPONSIBLE_FIELDS.map((f) => <DetailInput key={f.key} f={f} value={l.details?.[f.key]} />)}</div>
      </fieldset>
      <RouteEditor initial={l.itinerary ?? []} places={placeIndex.map(({ key, name, country }) => ({ key, name, country }))} />
      <fieldset className="grid gap-4 rounded-[var(--radius-card)] bg-paper p-5">
        <legend className="px-1 text-[0.9375rem] font-semibold text-forest-900">Starting price per person</legend>
        <p className="text-[0.875rem] text-stone-600">Travellers see the full price. Park and conservation fees, permits and government taxes are listed separately: they pass straight to you and carry no commission. If you add season and group prices below, this is filled in from the lowest of them.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <F id="lcu" label="Currency"><select id="lcu" name="currency" defaultValue={l.currency ?? 'USD'} className={fieldCls}>{['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'].map((c) => <option key={c}>{c}</option>)}</select></F>
          <F id="lp" label="Full price"><input id="lp" name="price" inputMode="decimal" defaultValue={major(l.from_price_minor)} className={fieldCls} /></F>
          <F id="lpp" label="Of which park fees and permits"><input id="lpp" name="pass_through" inputMode="decimal" defaultValue={major(l.pass_through_minor ?? 0)} className={fieldCls} /></F>
        </div>
        <F id="lpn" label="What the fees cover"><input id="lpn" name="pass_through_note" maxLength={400} placeholder="e.g. Maasai Mara conservancy fees, 3 nights" defaultValue={l.pass_through_note ?? ''} className={fieldCls} /></F>
      </fieldset>
      <PriceEditor initial={l.price_tiers ?? []} currency={l.currency ?? 'USD'} />
      <F id="lbm" label="How travellers book"><select id="lbm" name="booking_mode" defaultValue={l.booking_mode ?? 'request'} className={fieldCls}>
        <option value="enquire">Enquiry only: you send a proposal</option><option value="request">Request to book: you confirm within 48 hours</option><option value="instant">Instant booking on dates you open</option></select></F>
      <F id="lpi" label="What’s included"><textarea id="lpi" name="price_includes" rows={3} maxLength={1000} defaultValue={l.price_includes ?? ''} className={`${fieldCls} py-3`} /></F>
      <F id="lpx" label="Not included"><textarea id="lpx" name="price_excludes" rows={3} maxLength={1000} placeholder="e.g. International flights, visas, tips, drinks" defaultValue={l.price_excludes ?? ''} className={`${fieldCls} py-3`} /></F>
      <F id="lcp" label="Cancellation policy"><textarea id="lcp" name="cancellation_policy" rows={3} maxLength={2000} defaultValue={l.cancellation_policy ?? ''} className={`${fieldCls} py-3`} /></F>
    </ActionForm>
  );
}
