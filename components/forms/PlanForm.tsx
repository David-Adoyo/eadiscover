'use client';
import { useActionState, useEffect, useId, useRef } from 'react';
import { track } from '@/lib/track';
import { submitPlan, type PlanState } from '@/app/actions';
import { Button } from '@/components/ui/Button';
import { announce } from '@/components/ui/Announcer';
import Link from 'next/link';
import { money } from '@/lib/commerce/commission';
import { Converted } from '@/components/fx/Fx';

const CONSENT = 'Email me about my trip. I can unsubscribe at any time.';
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const field = 'mt-2 block min-h-12 w-full rounded-[10px] border border-forest-900/20 bg-white px-4 text-base text-charcoal-900 outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] placeholder:text-stone-600/70 focus:border-forest-900 focus:shadow-[0_0_0_1px_var(--color-forest-900)]';
const label = 'text-[0.8125rem] font-medium text-forest-900';
const err = 'mt-1.5 text-[0.8125rem] text-error';
const chip = 'press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-forest-900/20 bg-paper px-4 text-[0.9375rem] font-medium text-forest-900 transition-colors duration-[var(--duration-base)] has-[:checked]:border-forest-900 has-[:checked]:bg-forest-900 has-[:checked]:text-ivory-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ochre-500';

type Opt = { value: string; label: string };
export function PlanForm({ markets, interests, initialMarket, initialPlace, initialMarkets = [], initialInterests = [], initialMessage, partner }: { partner?: { slug: string; name: string }; markets: Opt[]; interests: Opt[]; initialMarket?: string; initialPlace?: string; initialMarkets?: string[]; initialInterests?: string[]; initialMessage?: string }) {
  const [state, action, pending] = useActionState<PlanState, FormData>(submitPlan, { status: 'idle' });
  const id = useId();
  const ok = useRef<HTMLDivElement>(null);
  const year = new Date().getFullYear();
  useEffect(() => { if (state.message) announce(state.message); if (state.status === 'ok') { ok.current?.focus(); track('trip_request_sent', { matches: state.matches?.length ?? 0 }); } }, [state]);
  const fe = state.fieldErrors ?? {};

  if (state.status === 'ok')
    return (
      <div ref={ok} tabIndex={-1} className="on-dark rounded-[var(--radius-panel)] bg-forest-900 p-8 text-ivory-50 outline-none md:p-12">
        <svg viewBox="0 0 24 24" className="h-8 w-8 text-ochre-300" aria-hidden><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <p className="display mt-4 text-display-md">Request sent.</p>
        {state.ref && <p className="mt-3 inline-flex rounded-full border border-ochre-200/50 px-4 py-1.5 text-[0.875rem] tabular-nums text-ochre-200">Reference {state.ref}</p>}
        <p className="mt-3 max-w-[52ch] text-lead text-ivory-50/90">{state.message}</p>
        {state.matches && state.matches.length > 0 ? (
          <section aria-labelledby={`${id}-fit`} className="mt-10 border-t border-ivory-50/15 pt-8">
            <h2 id={`${id}-fit`} className="display text-[1.5rem]">Trips that <em className="text-ochre-200">fit</em> your plan</h2>
            <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-ivory-50/80">From verified local partners, ranked by your budget, places, month, group size and trip length. Prices are the partner’s own for your group.</p>
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {state.matches.map((m) => (
                <li key={m.slug}>
                  <Link href={`/listings/${m.slug}`} className="press group block h-full rounded-[var(--radius-card)] border border-ivory-50/15 bg-ivory-50/[0.04] p-5 transition-colors duration-[var(--duration-base)] hover:border-ochre-200/60">
                    <p className={`caps text-[0.6875rem] tracking-[0.14em] ${m.fit === 'within' ? 'text-ochre-200' : 'text-ivory-50/70'}`}>{m.fit === 'within' ? 'Within your budget' : m.fit === 'near' ? 'A little over your budget' : 'Matches your plan'}</p>
                    <p className="mt-2 text-[1.0625rem] font-semibold leading-snug text-ivory-50 group-hover:underline">{m.title}</p>
                    <p className="mt-1 text-[0.875rem] text-ivory-50/75">{m.partner}{m.days ? ` · ${m.days} days` : ''}{m.route.length ? ` · ${m.route.slice(0, 3).join(', ')}` : ''}</p>
                    <p className="mt-3 text-[0.9375rem] text-ivory-50">
                      <strong>{money(m.perPerson, m.currency)}</strong> per person · {money(m.total, m.currency)} for {m.pax} <Converted minor={m.perPerson} currency={m.currency} className="text-ivory-50/70" prefix=" (≈ " suffix=" pp)" />
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">{m.reasons.slice(0, 3).map((r) => <li key={r} className="rounded-full bg-ivory-50/10 px-2.5 py-1 text-[0.75rem] text-ivory-50/85">{r}</li>)}</ul>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.8125rem] text-ivory-50/65">Includes park fees where the partner lists them. Final price is confirmed when you book.</p>
          </section>
        ) : (
          <p className="mt-8 max-w-[60ch] border-t border-ivory-50/15 pt-6 text-[0.9375rem] text-ivory-50/80">No live trip matches your plan yet, so our team will suggest verified partners by email. <Link href="/experiences" className="link-underline text-ivory-50">Browse all trips</Link></p>
        )}
      </div>
    );

  return (
    <form action={action} noValidate className="grid gap-10">
      {partner && <input type="hidden" name="partner" value={partner.slug} />}
      <div aria-hidden className="absolute left-[-9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      {initialPlace && <input type="hidden" name="place" value={initialPlace} />}

      <fieldset aria-describedby={fe.where ? `${id}-where-err` : undefined}>
        <legend className="display text-[1.5rem] text-forest-900"><span className="text-ochre-700">1.</span> Where are you drawn to?</legend>
        <p className="mt-1 text-[0.875rem] text-stone-600">Choose as many as you like.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {markets.map((m) => (
            <label key={m.value} className={chip}>
              <input type="checkbox" name="where" value={m.value} defaultChecked={m.value === initialMarket || initialMarkets.includes(m.value)} className="sr-only" />{m.label}
            </label>
          ))}
          <label className={chip}><input type="checkbox" name="unsure" className="sr-only" />Not sure yet</label>
        </div>
        {fe.where && <p id={`${id}-where-err`} className={err}>{fe.where}</p>}
      </fieldset>

      <fieldset>
        <legend className="display text-[1.5rem] text-forest-900"><span className="text-ochre-700">2.</span> When, and for how long?</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={`${id}-month`} className={label}>Month</label>
            <select id={`${id}-month`} name="month" className={field} defaultValue=""><option value="">Flexible</option>{months.map((m) => <option key={m}>{m}</option>)}</select>
          </div>
          <div>
            <label htmlFor={`${id}-year`} className={label}>Year</label>
            <select id={`${id}-year`} name="year" className={field} defaultValue=""><option value="">Not sure</option>{[year, year + 1, year + 2].map((y) => <option key={y}>{y}</option>)}</select>
          </div>
          <div>
            <label htmlFor={`${id}-len`} className={label}>Length</label>
            <select id={`${id}-len`} name="length" className={field} defaultValue=""><option value="">Not sure</option><option>Up to a week</option><option>1–2 weeks</option><option>2–3 weeks</option><option>More than 3 weeks</option></select>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend className="display text-[1.5rem] text-forest-900"><span className="text-ochre-700">3.</span> Who’s travelling, and what for?</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={`${id}-ad`} className={label}>Adults</label>
            <input id={`${id}-ad`} name="adults" type="number" min={1} max={30} defaultValue={2} inputMode="numeric" className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-ch`} className={label}>Children</label>
            <input id={`${id}-ch`} name="children" type="number" min={0} max={20} defaultValue={0} inputMode="numeric" className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-bud`} className={label}>Budget per person <span className="font-normal text-stone-600">(optional)</span></label>
            <select id={`${id}-bud`} name="budget" className={field} defaultValue=""><option value="">Rather not say</option><option>Under US$3,000</option><option>US$3,000–6,000</option><option>US$6,000–10,000</option><option>Over US$10,000</option></select>
          </div>
          <div>
            <label htmlFor={`${id}-style`} className={label}>Travel style <span className="font-normal text-stone-600">(optional)</span></label>
            <select id={`${id}-style`} name="style" className={field} defaultValue=""><option value="">No preference</option><option>Simple and comfortable</option><option>Mid-range lodges and camps</option><option>Luxury</option><option>A mix</option></select>
          </div>
          <div>
            <label htmlFor={`${id}-priv`} className={label}>Private or group <span className="font-normal text-stone-600">(optional)</span></label>
            <select id={`${id}-priv`} name="privacy" className={field} defaultValue=""><option value="">Either</option><option>Private trip</option><option>Small group</option></select>
          </div>
        </div>
        <p className="mt-6 text-[0.8125rem] font-medium text-forest-900">Interests</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {interests.map((i) => <label key={i.value} className={chip}><input type="checkbox" name="interest" value={i.label} defaultChecked={initialInterests.includes(i.label)} className="sr-only" />{i.label}</label>)}
        </div>
      </fieldset>

      <fieldset>
        <legend className="display text-[1.5rem] text-forest-900"><span className="text-ochre-700">4.</span> How do we reach you?</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className={label}>Your name</label>
            <input id={`${id}-name`} name="name" autoComplete="name" required aria-invalid={!!fe.name} aria-describedby={fe.name ? `${id}-name-err` : undefined} className={field} />
            {fe.name && <p id={`${id}-name-err`} className={err}>{fe.name}</p>}
          </div>
          <div>
            <label htmlFor={`${id}-email`} className={label}>Email address</label>
            <input id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" required aria-invalid={!!fe.email} aria-describedby={fe.email ? `${id}-email-err` : undefined} className={field} placeholder="name@example.com" />
            {fe.email && <p id={`${id}-email-err`} className={err}>{fe.email}</p>}
          </div>
          <div>
            <label htmlFor={`${id}-res`} className={label}>Country you live in <span className="font-normal text-stone-600">(optional)</span></label>
            <input id={`${id}-res`} name="residence" autoComplete="country-name" maxLength={60} className={field} />
          </div>
          <div>
            <label htmlFor={`${id}-cb`} className={label}>Best way to reach you</label>
            <select id={`${id}-cb`} name="contact_by" className={field} defaultValue="Email"><option>Email</option><option>WhatsApp</option><option>Phone call</option></select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-ph`} className={label}>WhatsApp or phone, with country code <span className="font-normal text-stone-600">(needed if you choose WhatsApp or a call)</span></label>
            <input id={`${id}-ph`} name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={40} placeholder="+44 7700 900123" aria-invalid={!!fe.phone} aria-describedby={`${id}-ph-note${fe.phone ? ` ${id}-ph-err` : ''}`} className={field} />
            <p id={`${id}-ph-note`} className="mt-1.5 text-[0.8125rem] text-stone-600">Only our team sees this. It is never shared with partners.</p>
            {fe.phone && <p id={`${id}-ph-err`} className={err}>{fe.phone}</p>}
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor={`${id}-msg`} className={label}>Anything else? <span className="font-normal text-stone-600">(optional)</span></label>
          <textarea id={`${id}-msg`} name="message" rows={4} defaultValue={initialMessage} className={`${field} py-3`} placeholder="A special occasion, the pace you like, places you’ve already been…" />
        </div>
        <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-[0.875rem] leading-snug text-stone-600">
          <input type="checkbox" name="consent" className="mt-0.5 h-5 w-5 shrink-0 rounded-[2px] accent-forest-900" aria-invalid={!!fe.consent} aria-describedby={fe.consent ? `${id}-c-err` : undefined} />
          <span>{CONSENT}</span>
          <input type="hidden" name="consent_text" value={CONSENT} />
        </label>
        {fe.consent && <p id={`${id}-c-err`} className={err}>{fe.consent}</p>}
      </fieldset>

      {state.status === 'error' && <p className={err} role="alert">{state.message ?? 'Please check the highlighted answers.'}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" variant="primary" disabled={pending}>{pending ? 'Sending…' : 'Send my request'}</Button>
        <p className="text-[0.8125rem] text-stone-600">A person reads every request. Nothing is booked or charged.</p>
      </div>
    </form>
  );
}
