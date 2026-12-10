'use client';
import { useState } from 'react';
const tokens = [
  ['duration-instant', '100ms', 'var(--ease-out-premium)'], ['duration-fast', '180ms', 'var(--ease-out-premium)'], ['duration-base', '280ms', 'var(--ease-out-premium)'],
  ['duration-slow', '600ms', 'var(--ease-out-premium)'], ['duration-editorial', '900ms', 'var(--ease-out-premium)'], ['ease-in-out-premium', '600ms', 'var(--ease-in-out-premium)'],
];
export function MotionDemo() {
  const [on, setOn] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOn((o) => !o)} className="press min-h-11 rounded-[10px] bg-forest-900 px-5 text-ivory-50">Play</button>
      <ul className="mt-6 space-y-3">
        {tokens.map(([n, d, e]) => (
          <li key={n} className="grid grid-cols-[12rem_1fr] items-center gap-4 text-[0.875rem]">
            <span><code>{n}</code> <span className="text-stone-600">{d}</span></span>
            <span className="relative h-8 rounded-[2px] bg-sand-200"><span className="absolute left-0 top-0 h-8 w-8 rounded-[2px] bg-ochre-500" style={{ transform: on ? 'translateX(calc(min(60vw, 40rem)))' : 'none', transition: `transform ${d} ${e}` }} /></span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.875rem] text-stone-600">Spring (sheets, carousels): stiffness 170, damping 26. All motion collapses to instant under prefers-reduced-motion.</p>
    </div>
  );
}
