import { getViewer, viewerCan } from '@/lib/auth';
import type { Perm } from '@/lib/staff';
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Shared layout for the partner portal, admin and account sub-pages. */
export async function PortalShell({ eyebrow, title, intro, nav: allNav, active, children, actions }: { eyebrow: string; title: ReactNode; intro?: ReactNode; nav?: { href: string; label: string; perm?: Perm }[]; active?: string; children: ReactNode; actions?: ReactNode }) {
  // Staff see only the admin areas their role grants (the pages and actions check again on the server).
  const v = allNav?.some((i) => i.perm) ? await getViewer() : null;
  const nav = allNav?.filter((i) => !i.perm || viewerCan(v, i.perm));
  return (
    <div className="pt-[var(--header-h)]">
      <div className="wrap pb-20 pt-[clamp(1.5rem,5svh,3rem)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-[0.9375rem] font-medium text-ochre-700">{eyebrow}</p>
            <h1 className="display mt-2 text-display-md text-forest-900">{title}</h1>
            {intro && <div className="mt-3 text-[1.0625rem] leading-relaxed text-stone-600">{intro}</div>}
          </div>
          {actions}
        </div>
        {nav && (
          <nav aria-label={`${eyebrow} sections`} className="mt-8 flex gap-2 overflow-x-auto pb-1">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active === n.href ? 'page' : undefined}
                className={`press inline-flex min-h-11 shrink-0 items-center rounded-full px-5 text-[0.9375rem] font-medium ${active === n.href ? 'bg-forest-900 text-ivory-50' : 'bg-sand-200 text-forest-900 hover:bg-sand-300'}`}>{n.label}</Link>
            ))}
          </nav>
        )}
        <div className="mt-8 grid min-w-0 gap-4 [&>*]:min-w-0">{children}</div>
      </div>
    </div>
  );
}

export function Panel({ title, id, children, aside, className = '' }: { title?: ReactNode; id?: string; children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={title && id ? id : undefined} className={`min-w-0 rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8 ${className}`}>
      {title && (
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id={id} className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

const tone: Record<string, string> = {
  verified: 'bg-forest-900 text-ivory-50', published: 'bg-forest-900 text-ivory-50', approved: 'bg-forest-900 text-ivory-50', confirmed: 'bg-forest-900 text-ivory-50', completed: 'bg-forest-900 text-ivory-50', passed: 'bg-forest-900 text-ivory-50', succeeded: 'bg-forest-900 text-ivory-50', resolved: 'bg-forest-900 text-ivory-50',
  rejected: 'bg-error text-white', suspended: 'bg-error text-white', expired: 'bg-error text-white', failed: 'bg-error text-white', declined: 'bg-error text-white', removed: 'bg-error text-white',
};
export const Pill = ({ s }: { s: string }) => (
  <span className={`inline-flex rounded-full px-3 py-1 text-[0.75rem] font-semibold capitalize ${tone[s] ?? 'bg-paper text-forest-900'}`}>{s.replace(/_/g, ' ')}</span>
);

export const Empty = ({ children }: { children: ReactNode }) => <p className="text-charcoal-900">{children}</p>;

export function Table({ head, rows, caption, minWidth = 560 }: { head: string[]; rows: ReactNode[][]; caption: string; minWidth?: number }) {
  return (
    <div className="relative -mx-2 overflow-x-auto" tabIndex={0} role="region" aria-label={`${caption} (scrolls sideways)`}>
      <table style={{ minWidth }} className="w-full border-collapse text-left text-[0.9375rem]">
        <caption className="sr-only">{caption}</caption>
        <thead><tr>{head.map((h, i) => <th key={h || i} scope="col" className="px-2 pb-3 text-[0.8125rem] font-semibold text-stone-600">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-forest-900/10 align-top">{r.map((c, j) => <td key={j} className="px-2 py-3 text-charcoal-900">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const fmtDate = (d: string | null | undefined) => (d ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date(d)) : '—');
export const TestBadge = () => <span className="inline-flex rounded-full bg-ochre-100 px-3 py-1 text-[0.75rem] font-semibold text-forest-900">Test mode — no money moves</span>;
