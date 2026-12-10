import type { Metadata } from 'next';
import { Logo, Symbol, type LogoDirection } from '@/components/brand/Logo';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge, SampleBadge, Verification } from '@/components/ui/Badge';
import { SaveButton } from '@/components/ui/SaveButton';
import { InterestForm } from '@/components/forms/InterestForm';
import { DesktopSearch, MobileSearch } from '@/components/home/SearchBar';
import { contrast, grade } from '@/lib/contrast';
import { unresolvedPlaceholders } from '@/config/site';
import { MotionDemo } from './MotionDemo';

export const metadata: Metadata = { title: 'Style guide', robots: { index: false, follow: false } };

const scales = {
  forest: ['#eef3f1', '#d5e1dd', '#abc3bb', '#7e9f95', '#557c71', '#3a6156', '#2a4c43', '#213d36', '#1c342f', '#172d29'],
  ochre: ['#fbf5ee', '#f4e6d3', '#e9cca8', '#dbae7e', '#ce9c66', '#c18b51', '#a8733d', '#8a5a2b', '#6b4421', '#4d3018'],
  sand: ['#fbf9f5', '#f3eee5', '#e9e1d2', '#d9cdb6', '#c4b394', '#ac9873', '#8d7a58', '#6d5e44', '#4e4331', '#322b20'],
};
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const pairs: [string, string, string, string][] = [
  ['charcoal-900', '#252724', 'ivory-50', '#F9F7F2'], ['forest-900', '#172D29', 'ivory-50', '#F9F7F2'], ['stone-600', '#5E625B', 'ivory-50', '#F9F7F2'],
  ['ochre-700', '#8A5A2B', 'ivory-50', '#F9F7F2'], ['ochre-700', '#8A5A2B', 'white', '#FFFFFF'], ['ochre-700', '#8A5A2B', 'sand-100', '#F3EEE5'],
  ['stone-600', '#5E625B', 'sand-100', '#F3EEE5'], ['forest-900', '#172D29', 'sand-200', '#E9E1D2'], ['ivory-50', '#F9F7F2', 'forest-900', '#172D29'],
  ['ochre-500', '#C18B51', 'forest-900', '#172D29'], ['ochre-500', '#C18B51', 'forest-950', '#0F1E1B'], ['ochre-500 (decorative only)', '#C18B51', 'ivory-50', '#F9F7F2'],
  ['forest-950', '#0F1E1B', 'ochre-500', '#C18B51'], ['error', '#A33A2B', 'ivory-50', '#F9F7F2'], ['success', '#2F6B4F', 'ivory-50', '#F9F7F2'],
];
const directions: { d: LogoDirection; name: string; why: string }[] = [
  { d: 'horizon', name: 'A · Horizon (recommended)', why: 'A sun meeting the horizon, its lower half drawn as the lines of the plains. It carries the Living Hero idea — every time of day starts at the horizon — and reads at 16px.' },
  { d: 'waypoint', name: 'B · Waypoint', why: 'Three strokes of a path form an abstract “E” and end at a point of arrival. Journey-led and very compact, though less emotional.' },
  { d: 'meridian', name: 'C · Meridian', why: 'Two arcs cross into a lens: the act of looking closely. Distinctive and calm; risks reading as an eye or a globe at small sizes.' },
];

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-forest-900/12 py-14"><h2 className="eyebrow text-ochre-700">{title}</h2><div className="mt-8">{children}</div></section>
);

export default function Styleguide() {
  return (
    <div className="wrap pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-display-lg text-forest-900">Style <em>guide</em></h1>
      <p className="mt-4 max-w-2xl text-lead text-stone-600">Living reference for East Africa Discover. Tokens live in <code>app/globals.css</code>; brand values in <code>config/site.ts</code>. Not indexed.</p>

      <Section title="Logo directions">
        <div className="grid gap-6 md:grid-cols-3">
          {directions.map((x) => (
            <figure key={x.d} className="rounded-[16px] border border-forest-900/12 bg-white p-6">
              <div className="flex items-center gap-6 text-forest-900"><Symbol direction={x.d} className="h-16 w-16" title={x.name} /><Symbol direction={x.d} className="h-6 w-6" /></div>
              <div className="mt-6 text-forest-900"><Logo direction={x.d} /></div>
              <div className="mt-4 rounded-[10px] bg-forest-900 p-4 text-ivory-50"><Logo direction={x.d} /></div>
              <figcaption className="mt-5"><p className="font-semibold text-forest-900">{x.name}</p><p className="mt-2 text-[0.9375rem] text-stone-600">{x.why}</p></figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-end gap-10 text-forest-900"><Logo stacked /><div className="rounded-[10px] bg-forest-900 p-3 text-ivory-50"><Symbol className="h-10 w-10 [--logo-accent:#C18B51]" /></div></div>
      </Section>

      <Section title="Colour · tonal scales">
        <div className="space-y-4">
          {Object.entries(scales).map(([name, hexes]) => (
            <div key={name} className="grid grid-cols-[6rem_1fr] items-center gap-4">
              <p className="font-medium text-forest-900">{name}</p>
              <ul className="grid grid-cols-10 overflow-hidden rounded-[10px]">
                {hexes.map((h, i) => <li key={h} className="h-16 p-2 text-[0.625rem] leading-tight" style={{ background: h, color: contrast('#000000', h) >= contrast('#FFFFFF', h) ? '#000000' : '#FFFFFF' }}>{steps[i]}<br />{h}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Colour · measured contrast (WCAG 2.x)">
        <table className="w-full text-left text-[0.9375rem]">
          <thead className="text-stone-600"><tr><th className="py-2 font-medium">Sample</th><th className="font-medium">Text</th><th className="font-medium">Background</th><th className="font-medium">Ratio</th><th className="font-medium">Grade</th></tr></thead>
          <tbody>
            {pairs.map(([fn, f, bn, b]) => { const r = contrast(f, b); return (
              <tr key={fn + bn} className="border-t border-forest-900/10"><td className="py-2">{fn.includes('decorative') ? <span aria-hidden className="inline-flex h-7 w-24 items-center justify-center rounded-[2px]" style={{ background: b }}><span className="h-1 w-14 rounded-full" style={{ background: f }} /></span> : <span className="inline-block rounded-[2px] px-3 py-1" style={{ color: f, background: b }}>Aa Kigali</span>}</td><td>{fn}</td><td>{bn}</td><td className="tabular-nums">{r.toFixed(2)}:1</td><td className={grade(r) === 'Fail' || fn.includes('decorative') ? 'text-error' : ''}>{grade(r)}{fn.includes('decorative') ? ' — never for text' : ''}</td></tr>
            ); })}
          </tbody>
        </table>
      </Section>

      <Section title="Typography">
        <div className="space-y-6 text-forest-900">
          <p className="display text-display-xl">Display XL <em>italic</em></p>
          <p className="display text-display-lg">Display LG — Inter Tight, Cormorant italic accent</p>
          <p className="display text-display-md">Display MD <em>never below 24px</em></p>
          <p className="display text-display-sm">Display SM — card titles</p>
          <p className="text-lead text-charcoal-900">Lead — Inter. Watch two million wildebeest cross the Mara River.</p>
          <p className="measure text-charcoal-900">Body — Inter at 16px with a 1.65 line-height and a 68-character measure. Short, vivid, specific sentences. Show, don’t gush.</p>
          <p className="eyebrow text-ochre-700">Eyebrow · 12px · tracked</p>
        </div>
      </Section>

      <Section title="Motion tokens">
        <MotionDemo />
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button arrow>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ochre" arrow>Ochre</Button><Button loading>Loading</Button><Button disabled>Disabled</Button><ButtonLink href="/styleguide" variant="text">Text link</ButtonLink>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[16px] bg-forest-900 p-6 on-dark"><Button variant="light" arrow>Light</Button><Button variant="outline-light">Outline light</Button><Button variant="ochre">Ochre on forest</Button></div>
      </Section>

      <Section title="Badges, verification & save">
        <div className="flex flex-wrap items-center gap-4"><SampleBadge /><Badge>Sand</Badge><Badge tone="forest">Forest</Badge><Badge tone="outline">Draft</Badge><Verification state="pending" /><Verification state="id-verified" /><SaveButton id="styleguide-demo" label="Demo item" tone="dark" /></div>
      </Section>

      <Section title="Discovery search">
        <div className="rounded-[16px] bg-forest-900 p-6"><DesktopSearch /></div>
        <div className="mt-6 max-w-sm rounded-[16px] bg-forest-900 p-6"><MobileSearch /></div>
      </Section>

      <Section title="Forms">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-[16px] bg-white p-6"><InterestForm topic="styleguide-demo" withName withMessage /></div>
          <div className="rounded-[16px] bg-forest-900 p-6 on-dark"><InterestForm topic="styleguide-demo-dark" tone="dark" /></div>
        </div>
      </Section>

      <Section title="Unresolved owner placeholders">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{unresolvedPlaceholders().map((p) => <li key={p}><code className="rounded-[2px] bg-sand-200 px-2 py-1 text-[0.8125rem]">{p}</code></li>)}</ul>
      </Section>
    </div>
  );
}
