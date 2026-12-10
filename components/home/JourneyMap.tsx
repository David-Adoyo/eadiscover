'use client';
import { useEffect, useRef, useState } from 'react';

// Positions are a simple equirectangular projection (lon 28.5–41°E, lat 1.5°N–7°S) into a 1000×700 box.
const P = {
  kigali: [125, 284], bwindi: [96, 210], mara: [528, 247], serengeti: [504, 313], stoneTown: [855, 631],
  nairobi: [666, 229], kilimanjaro: [708, 376],
} as const;
const stops = [
  { k: 'kigali', name: 'Kigali', sub: 'Rwanda', dx: 18, dy: 34 },
  { k: 'bwindi', name: 'Bwindi', sub: 'Uganda', dx: 18, dy: -14 },
  { k: 'mara', name: 'Maasai Mara', sub: 'Kenya', dx: -16, dy: -30, end: true },
  { k: 'serengeti', name: 'Serengeti', sub: 'Tanzania', dx: 18, dy: 30 },
  { k: 'stoneTown', name: 'Stone Town', sub: 'Zanzibar, Tanzania', dx: -18, dy: -22, end: true },
] as const;

const route = `M${P.kigali} C170 250 150 210 ${P.bwindi} Q320 110 ${P.mara} Q560 280 ${P.serengeti} Q760 360 ${P.stoneTown}`;

export function JourneyMap() {
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 1000 700" className="h-auto w-full" role="img" aria-labelledby="map-t map-d">
      <title id="map-t">Sample multi-country route</title>
      <desc id="map-d">A stylised map: Kigali in Rwanda, to Bwindi in Uganda, to the Maasai Mara in Kenya, to the Serengeti in Tanzania, ending in Stone Town, Zanzibar.</desc>
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#F9F7F2" opacity="0.13" /></pattern>
        <radialGradient id="lake" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#557C71" stopOpacity=".45" /><stop offset="1" stopColor="#557C71" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1000" height="700" fill="url(#dots)" />
      <ellipse cx="360" cy="230" rx="150" ry="140" fill="url(#lake)" />
      <text x="330" y="300" textAnchor="middle" className="fill-ivory-50/45 font-display text-[22px] italic">Lake Victoria</text>
      <text x="940" y="470" textAnchor="end" className="fill-ivory-50/35 font-display text-[24px] italic">Indian Ocean</text>
      {[['UGANDA', 300, 60], ['KENYA', 760, 110], ['TANZANIA', 520, 560], ['RWANDA', 30, 400]].map(([t, x, y]) => (
        <text key={t as string} x={x as number} y={y as number} className="fill-ivory-50/40 text-[13px] font-semibold tracking-[0.3em] max-md:text-[22px]">{t}</text>
      ))}
      {(['nairobi', 'kilimanjaro'] as const).map((k) => <circle key={k} cx={P[k][0]} cy={P[k][1]} r="3" fill="#F9F7F2" opacity=".35" />)}
      <text x={P.nairobi[0] + 10} y={P.nairobi[1] + 18} className="fill-ivory-50/45 text-[13px] max-md:hidden">Nairobi</text>
      <text x={P.kilimanjaro[0] + 10} y={P.kilimanjaro[1] + 4} className="fill-ivory-50/45 text-[13px] max-md:hidden">Kilimanjaro</text>
      <path d={route} fill="none" stroke="#F9F7F2" strokeOpacity=".12" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
      <path
        d={route}
        pathLength={1}
        fill="none"
        stroke="#C18B51"
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transition: 'stroke-dashoffset 2600ms cubic-bezier(0.65,0,0.35,1) 200ms' }}
      />
      {stops.map((s, i) => {
        const [x, y] = P[s.k];
        const d = 300 + i * 520;
        return (
          <g key={s.k} style={{ opacity: on ? 1 : 0, transition: `opacity 500ms ${d}ms` }}>
            <circle cx={x} cy={y} r="11" fill="#C18B51" opacity=".22" />
            <circle cx={x} cy={y} r="5.5" fill="#C18B51" stroke="#172D29" strokeWidth="2" />
            <text x={x + s.dx} y={y + s.dy} textAnchor={'end' in s ? 'end' : 'start'}>
              <tspan className="fill-ivory-50 font-display text-[26px] max-md:text-[46px]">{s.name}</tspan>
              <tspan x={x + s.dx} dy="1.55em" className="fill-ivory-50/60 text-[13px] max-md:text-[24px]">{s.sub}</tspan>
            </text>
          </g>
        );
      })}
    </svg>
  );
}
