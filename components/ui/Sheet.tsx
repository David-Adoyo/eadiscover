'use client';
import { AnimatePresence, LazyMotion, domMax, m, useDragControls, type PanInfo } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const spring = { type: 'spring' as const, stiffness: 170, damping: 26, mass: 0.9 };

/**
 * Bottom sheet: spring physics, drag-to-dismiss from the handle, focus trapped,
 * background scroll locked, Escape closes and focus returns to the trigger.
 */
export function Sheet({ open, onClose, label, children, full = false, tone = 'light', side = 'bottom' }: { open: boolean; onClose: () => void; label: string; children: ReactNode; full?: boolean; tone?: 'light' | 'dark'; side?: 'bottom' | 'right' }) {
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>('[data-autofocus], input, button, a')?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const f = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0]!, last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.body.style.overflow = overflow; document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose(); };

  if (typeof document === 'undefined') return null;
  // A side drawer on wide screens; on phones every panel is a bottom sheet.
  const right = side === 'right' && window.matchMedia('(min-width: 640px)').matches;
  return createPortal(
    <LazyMotion features={domMax} strict>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[80]">
            <m.div className="absolute inset-0 bg-black/65" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }} onClick={onClose} />
            <m.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              className={`absolute flex flex-col overflow-hidden ${right ? 'inset-y-3 right-3 w-[min(30rem,calc(100%-1.5rem))] rounded-[var(--radius-panel)] shadow-[0_30px_80px_-20px_rgba(15,30,27,0.45)]' : `inset-x-0 bottom-0 rounded-t-[var(--radius-panel)] ${full ? 'top-0 rounded-none sm:top-6 sm:rounded-t-[var(--radius-panel)]' : 'max-h-[92dvh]'}`} ${tone === 'dark' ? 'on-dark bg-[#0b0f0e] text-ivory-50' : 'bg-sand-100 text-charcoal-900'}`}
              initial={right ? { x: '108%' } : { y: '100%' }}
              animate={right ? { x: 0 } : { y: 0 }}
              exit={right ? { x: '108%' } : { y: '100%' }}
              transition={spring}
              drag={right ? false : 'y'}
              dragListener={false}
              dragControls={drag}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={onDragEnd}
            >
              {!right && <div className="flex shrink-0 cursor-grab touch-none justify-center pb-2 pt-3 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)}>
                <span className={`h-1 w-10 rounded-full ${tone === 'dark' ? 'bg-ivory-50/30' : 'bg-forest-900/20'}`} aria-hidden />
              </div>}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain safe-bottom">{children}</div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </LazyMotion>,
    document.body,
  );
}
