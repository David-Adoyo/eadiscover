import type { GuideMapData } from '@/lib/guides/maps';
import type { Guide } from '@/lib/guides/types';

type Pt = readonly [number, number];
const serif = { fontFamily: 'var(--font-serif)' };
const cap = 'fill-stone-600 text-[9px] font-semibold uppercase tracking-[0.14em]';

/** Our own map for a guide: outline from Natural Earth, numbered pins that light up with the matching card. */
export function GuideMap({ data, guide }: { data: GuideMapData; guide: Guide }) {
  const id = `${guide.slug}-map-title`;
  const [, , w] = data.viewBox.split(' ').map(Number);
  return (
    <svg viewBox={data.viewBox} role="img" aria-labelledby={id} className="h-full w-full overflow-hidden">
      <title id={id}>{guide.map.label}</title>
      <g className="fill-sand-200 stroke-sand-400" strokeWidth={0.8}>
        {data.neighbours.map((n) => <path key={n.name} d={n.d} />)}
      </g>
      <path d={data.outline} className="fill-ivory-50 stroke-forest-900" strokeWidth={1.2} strokeLinejoin="round" />
      {data.equator && (
        <>
          <line x1={data.equator[0][0]} y1={data.equator[0][1]} x2={data.equator[1][0]} y2={data.equator[1][1]} className="stroke-ochre-500" strokeWidth={0.8} strokeDasharray="3 4" />
          {data.equator[0][1] > 14 && <text x={(w ?? 400) - 10} textAnchor="end" y={data.equator[0][1] - 5} className="fill-ochre-700 text-[9px] font-semibold uppercase tracking-[0.14em]">Equator</text>}
        </>
      )}
      {guide.map.sea && (
        <text x={guide.map.sea.x} y={guide.map.sea.y} className="fill-stone-600 text-[10px] italic" style={serif}>
          <tspan x={guide.map.sea.x}>Indian</tspan><tspan x={guide.map.sea.x} dy={12}>Ocean</tspan>
        </text>
      )}
      {guide.map.countryLabels.map((l) => <text key={l.text} x={l.x} y={l.y} textAnchor={l.anchor} className={cap}>{l.text}</text>)}
      {Object.entries(guide.map.peakLabels).map(([k, l]) => {
        const p = data.peaks[k] as Pt | undefined;
        if (!p) return null;
        return (
          <g key={k}>
            <path d={`M${p[0] - 6} ${p[1] + 5}L${p[0]} ${p[1] - 6}L${p[0] + 6} ${p[1] + 5}Z`} className="fill-forest-900/70" />
            <text x={p[0] + l.dx} y={p[1] + 4} className="fill-stone-600 text-[9px] italic" style={serif}>{l.label}</text>
          </g>
        );
      })}
      {guide.places.map((p, i) => {
        const pt = data.points[p.slug] as Pt | undefined;
        if (!pt) return null;
        return (
          <g key={p.slug} data-pin={p.slug} className="g-pin">
            <circle cx={pt[0]} cy={pt[1]} r={14} className="g-pin-halo" />
            <circle cx={pt[0]} cy={pt[1]} r={8.5} className="g-pin-dot stroke-ivory-50" strokeWidth={1.5} />
            <text x={pt[0]} y={pt[1] + 3.2} textAnchor="middle" className="pointer-events-none fill-ivory-50 text-[9px] font-semibold">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}
