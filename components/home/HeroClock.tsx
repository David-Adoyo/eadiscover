'use client';
import { useEffect, useState } from 'react';
import { heroLine } from '@/lib/eat';

/** Server renders the first value; the client keeps the minute current. */
export function HeroClock({ initial, frozen }: { initial: string; frozen?: boolean }) {
  const [text, setText] = useState(initial);
  useEffect(() => {
    if (frozen) return;
    const tick = () => setText(heroLine().sentence);
    const t = setInterval(tick, 20_000);
    return () => clearInterval(t);
  }, [frozen]);
  return <span suppressHydrationWarning>{text}</span>;
}
