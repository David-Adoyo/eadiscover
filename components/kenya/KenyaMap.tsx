import { kenyaMap } from '@/lib/content/kenya-map';
import type { Place } from '@/lib/content/kenya';

type Pt = readonly [number, number];
const pts = kenyaMap.points as unknown as Record<string, Pt>;

/** Our own map of Kenya: outline from Natural Earth, numbered pins that light up with the matching card. */
export function KenyaMap({ places }: { places: Place[] }) {
  const peak = (p: Pt, label: string, dx = 8) => (
    <g>
      <path d={`M${p[0] - 6} ${p[1] + 5}L${p[0]} ${p[1] - 6}L${p[0] + 6} ${p[1] + 5}Z`} className="fill-forest-900/70" />
      <text x={p[0] + dx} y={p[1] + 4} className="fill-stone-600 text-[9px] italic" style={{ fontFamily: 'var(--font-serif)' }}>{label}</text>
    </g>
  );
  return (
    <svg viewBox={kenyaMap.viewBox} role="img" aria-labelledby="ke-map-title" className="h-full w-full overflow-hidden">
      <title id="ke-map-title">Map of Kenya with the places in this guide</title>
      <g className="fill-sand-200 stroke-sand-400" strokeWidth={0.8}>
        {kenyaMap.neighbours.map((n) => <path key={n.name} d={n.d} />)}
      </g>
      <path d={kenyaMap.kenya} className="fill-ivory-50 stroke-forest-900" strokeWidth={1.2} strokeLinejoin="round" />
      <line x1={kenyaMap.equator[0][0]} y1={kenyaMap.equator[0][1]} x2={kenyaMap.equator[1][0]} y2={kenyaMap.equator[1][1]} className="stroke-ochre-500" strokeWidth={0.8} strokeDasharray="3 4" />
      <text x={30} y={kenyaMap.equator[0][1] - 5} className="fill-ochre-700 text-[9px] font-semibold uppercase tracking-[0.14em]">Equator</text>
      <text x={330} y={420} className="fill-stone-600 text-[10px] italic" style={{ fontFamily: 'var(--font-serif)' }}>Indian</text>
      <text x={330} y={432} className="fill-stone-600 text-[10px] italic" style={{ fontFamily: 'var(--font-serif)' }}>Ocean</text>
      <text x={40} y={440} className="fill-stone-600 text-[9px] font-semibold uppercase tracking-[0.14em]">Tanzania</text>
      <text x={250} y={36} className="fill-stone-600 text-[9px] font-semibold uppercase tracking-[0.14em]">Ethiopia</text>
      <text x={394} y={200} textAnchor="end" className="fill-stone-600 text-[9px] font-semibold uppercase tracking-[0.14em]">Somalia</text>
      {peak(pts.kilimanjaro!, 'Kilimanjaro', -58)}
      {peak(pts.mtkenya!, 'Mt Kenya', -46)}
      {places.map((p, i) => {
        const pt = pts[p.slug];
        if (!pt) return null;
        return (
          <g key={p.slug} data-pin={p.slug} className="ke-pin">
            <circle cx={pt[0]} cy={pt[1]} r={14} className="ke-pin-halo" />
            <circle cx={pt[0]} cy={pt[1]} r={8.5} className="ke-pin-dot stroke-ivory-50" strokeWidth={1.5} />
            <text x={pt[0]} y={pt[1] + 3.2} textAnchor="middle" className="pointer-events-none fill-ivory-50 text-[9px] font-semibold">{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}
