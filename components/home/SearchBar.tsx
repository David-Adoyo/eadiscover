'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { suggest } from '@/lib/search';
import { monthNames } from '@/lib/data';

const Sheet = dynamic(() => import('@/components/ui/Sheet').then((m) => m.Sheet), { ssr: false });

type Q = { where: string; when: string; adults: number; children: number };

function useQuery() {
  const [q, setQ] = useState<Q>({ where: '', when: '', adults: 2, children: 0 });
  const router = useRouter();
  const submit = (over?: Partial<Q>) => {
    const v = { ...q, ...over };
    const p = new URLSearchParams();
    if (v.where) p.set('where', v.where);
    if (v.when) p.set('when', v.when);
    p.set('adults', String(v.adults));
    if (v.children) p.set('children', String(v.children));
    router.push(`/search?${p}`);
  };
  return { q, setQ, submit };
}

function WhereField({ value, onChange, onPick, dark = false }: { value: string; onChange: (v: string) => void; onPick: (v: string) => void; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId();
  const list = useMemo(() => suggest(value), [value]);
  return (
    <div className="relative">
      <label htmlFor={`${id}-w`} className="block text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ochre-700">Where</label>
      <input
        id={`${id}-w`}
        role="combobox"
        aria-expanded={open && list.length > 0}
        aria-controls={`${id}-lb`}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
        autoComplete="off"
        placeholder="A country, park or experience"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
          if (e.key === 'Enter' && active >= 0 && list[active]) { e.preventDefault(); onPick(list[active]!.value); setOpen(false); }
          if (e.key === 'Escape') setOpen(false);
        }}
        className={`mt-1 w-full bg-transparent text-[1rem] outline-none placeholder:text-stone-600/80 ${dark ? '' : 'text-charcoal-900'}`}
      />
      {open && list.length > 0 && (
        <ul id={`${id}-lb`} role="listbox" className="absolute left-0 top-full z-30 mt-4 max-h-80 w-[min(26rem,calc(100vw-3rem))] overflow-auto rounded-[16px] border border-forest-900/10 bg-white p-1.5 text-charcoal-900 shadow-[0_24px_48px_-24px_rgba(23,45,41,0.35)]">
          {!value && <li className="px-3 pb-1 pt-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-stone-600" role="presentation">Popular</li>}
          {list.map((s, i) => (
            <li
              key={s.href}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); onPick(s.value); setOpen(false); }}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-[10px] px-3 py-2 ${i === active ? 'bg-sand-200' : 'hover:bg-sand-100'}`}
            >
              <span className="font-medium text-forest-900">{s.label}</span>
              <span className="text-[0.8125rem] text-stone-600">{s.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WhenField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  const now = new Date();
  const opts = Array.from({ length: 13 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() + i, 1); return { v: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, l: `${monthNames[d.getMonth()]} ${d.getFullYear()}` }; });
  return (
    <div>
      <label htmlFor={`${id}-m`} className="block text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ochre-700">When</label>
      <select id={`${id}-m`} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full cursor-pointer appearance-none bg-transparent text-[1rem] text-charcoal-900 outline-none">
        <option value="">I’m flexible</option>
        {opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </div>
  );
}

function Stepper({ label, hint, value, min, onChange }: { label: string; hint: string; value: number; min: number; onChange: (n: number) => void }) {
  const btn = 'press grid h-11 w-11 place-items-center rounded-full border border-forest-900/20 text-forest-900 transition-colors hover:border-forest-900 disabled:opacity-35';
  return (
    <div className="flex items-center justify-between gap-6 py-2">
      <div><p className="font-medium text-forest-900">{label}</p><p className="text-[0.8125rem] text-stone-600">{hint}</p></div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>−</button>
        <output className="w-5 text-center tabular-nums" aria-live="polite">{value}</output>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 12} aria-label={`More ${label.toLowerCase()}`}>+</button>
      </div>
    </div>
  );
}

function WhoField({ q, setQ }: { q: Q; setQ: (f: (q: Q) => Q) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId();
  const summary = `${q.adults} adult${q.adults === 1 ? '' : 's'}${q.children ? `, ${q.children} child${q.children === 1 ? '' : 'ren'}` : ''}`;
  return (
    <div ref={ref} className="relative" onBlur={(e) => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ochre-700" id={`${uid}-l`}>Who</span>
      <button type="button" aria-expanded={open} aria-labelledby={`${uid}-l ${uid}-v`} onClick={() => setOpen((o) => !o)} className="mt-1 flex w-full items-center justify-between text-left text-[1rem] text-charcoal-900">
        <span id={`${uid}-v`}>{summary}</span>
        <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden><path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-4 w-80 rounded-[16px] border border-forest-900/10 bg-white p-4 shadow-[0_24px_48px_-24px_rgba(23,45,41,0.35)]">
          <Stepper label="Adults" hint="Ages 18+" value={q.adults} min={1} onChange={(n) => setQ((x) => ({ ...x, adults: n }))} />
          <Stepper label="Children" hint="Ages 0–17" value={q.children} min={0} onChange={(n) => setQ((x) => ({ ...x, children: n }))} />
        </div>
      )}
    </div>
  );
}

const searchIcon = <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" /></svg>;

/** Mobile: one tappable bar that opens a full-screen sheet. */
export function MobileSearch() {
  const { q, setQ, submit } = useQuery();
  const [sheet, setSheet] = useState(false);
  const [mounted, setMounted] = useState(false);
  const close = useCallback(() => setSheet(false), []);
  return (
    <>
      <button type="button" onClick={() => { setMounted(true); setSheet(true); }} onPointerEnter={() => setMounted(true)} aria-haspopup="dialog" className="press flex min-h-14 w-full items-center gap-3 rounded-[16px] bg-ivory-50 px-4 text-left text-forest-900 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)]">
        {searchIcon}
        <span className="flex-1"><span className="block text-[0.9375rem] font-medium">Where to?</span><span className="block text-[0.8125rem] text-stone-600">Anywhere · Any month · 2 adults</span></span>
      </button>
      {mounted && <Sheet open={sheet} onClose={close} label="Search" full>
        <form role="search" onSubmit={(e) => { e.preventDefault(); close(); submit(); }} className="flex min-h-full flex-col px-6 pb-6">
          <div className="flex items-center justify-between">
            <p className="display text-[2rem]">Where <em>to?</em></p>
            <button type="button" onClick={close} className="press grid h-11 w-11 place-items-center rounded-full border border-forest-900/15" aria-label="Close search">
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div className="mt-6 space-y-3">
            <div className="rounded-[16px] border border-forest-900/15 bg-white px-4 py-3"><WhereField value={q.where} onChange={(v) => setQ((x) => ({ ...x, where: v }))} onPick={(v) => setQ((x) => ({ ...x, where: v }))} /></div>
            <div className="rounded-[16px] border border-forest-900/15 bg-white px-4 py-3"><WhenField value={q.when} onChange={(v) => setQ((x) => ({ ...x, when: v }))} /></div>
            <div className="rounded-[16px] border border-forest-900/15 bg-white px-4 py-2">
              <Stepper label="Adults" hint="Ages 18+" value={q.adults} min={1} onChange={(n) => setQ((x) => ({ ...x, adults: n }))} />
              <Stepper label="Children" hint="Ages 0–17" value={q.children} min={0} onChange={(n) => setQ((x) => ({ ...x, children: n }))} />
            </div>
          </div>
          <div className="mt-auto pt-8">
            <button type="submit" className="press flex min-h-14 w-full items-center justify-center gap-2.5 rounded-[10px] bg-forest-900 font-medium text-ivory-50">{searchIcon} Search</button>
          </div>
        </form>
      </Sheet>}
    </>
  );
}

/** Tablet and desktop: three fields in one bar. */
export function DesktopSearch() {
  const { q, setQ, submit } = useQuery();
  return (
    <form role="search" aria-label="Discover" onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-stretch rounded-[16px] bg-ivory-50 p-2 text-forest-900 shadow-[0_32px_64px_-32px_rgba(23,45,41,0.45)]">
      <div className="flex-[1.5] rounded-[10px] px-5 py-3 transition-colors focus-within:bg-sand-100 hover:bg-sand-100/70"><WhereField value={q.where} onChange={(v) => setQ((x) => ({ ...x, where: v }))} onPick={(v) => setQ((x) => ({ ...x, where: v }))} /></div>
      <div className="my-3 w-px bg-forest-900/12" aria-hidden />
      <div className="flex-1 rounded-[10px] px-5 py-3 transition-colors focus-within:bg-sand-100 hover:bg-sand-100/70"><WhenField value={q.when} onChange={(v) => setQ((x) => ({ ...x, when: v }))} /></div>
      <div className="my-3 w-px bg-forest-900/12" aria-hidden />
      <div className="flex-1 rounded-[10px] px-5 py-3 transition-colors focus-within:bg-sand-100 hover:bg-sand-100/70"><WhoField q={q} setQ={setQ} /></div>
      <button type="submit" className="press ml-2 inline-flex min-w-32 items-center justify-center gap-2.5 rounded-[10px] bg-forest-900 px-6 font-medium text-ivory-50 transition-colors hover:bg-forest-700 lg:min-w-36">
        {searchIcon} Search
      </button>
    </form>
  );
}
