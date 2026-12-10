'use client';
import { useState } from 'react';
import { useSaved } from '@/lib/saved';
import { announce } from './Announcer';

export function SaveButton({ id, label, tone = 'light', className = '' }: { id: string; label: string; tone?: 'light' | 'dark'; className?: string }) {
  const { has, toggle } = useSaved();
  const saved = has(id);
  const [pulse, setPulse] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); const on = toggle(id); setPulse((p) => p + 1); announce(on ? `${label} saved` : `${label} removed from saved`); }}
      className={`press grid h-11 w-11 place-items-center rounded-full transition-colors duration-[var(--duration-fast)] ${tone === 'light' ? 'bg-ivory-50/90 text-forest-900 backdrop-blur-sm hover:bg-white' : 'border border-forest-900/15 text-forest-900 hover:border-forest-900'} ${className}`}
    >
      <svg key={pulse} viewBox="0 0 24 24" className={`h-5 w-5 ${pulse ? 'animate-[save-pop_420ms_var(--ease-out-premium)]' : ''}`} aria-hidden>
        <path d="M12 20s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z" fill={saved ? '#8A5A2B' : 'none'} stroke={saved ? '#8A5A2B' : 'currentColor'} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
