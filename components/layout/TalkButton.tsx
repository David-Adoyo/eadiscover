'use client';
import type { ReactNode } from 'react';
import { openTalk } from '@/lib/talk';

/** A link to /contact that opens the drawer instead when JavaScript is running. */
export function TalkButton({ topic, className = '', children }: { topic?: string; className?: string; children: ReactNode }) {
  return (
    <a
      href="/contact"
      aria-haspopup="dialog"
      className={className}
      onPointerEnter={() => import('@/components/ui/Sheet')}
      onClick={(e) => { e.preventDefault(); openTalk(topic); }}
    >
      {children}
    </a>
  );
}
