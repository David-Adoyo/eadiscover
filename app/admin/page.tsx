import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell } from '@/components/portal/ui';
import { adminNav } from './nav';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const v = await requireStaff('overview');
  const { denied } = await searchParams;
  const db = supabaseAdmin();
  const c = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const [review, listings, requests, inbox, cases, moments, reports] = await Promise.all([
    c(db.from('partners').select('id', { count: 'exact', head: true }).eq('status', 'in_review')),
    c(db.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'in_review')),
    c(db.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'requested')),
    c(db.from('submissions').select('id', { count: 'exact', head: true }).is('handled_at', null)),
    c(db.from('support_cases').select('id', { count: 'exact', head: true }).neq('status', 'resolved')),
    c(db.from('moments').select('id', { count: 'exact', head: true }).eq('status', 'submitted')),
    c(db.from('offplatform_reports').select('id', { count: 'exact', head: true }).eq('status', 'reported')),
  ]);
  const tiles: [string, number, string][] = [['Partners to verify', review, '/admin/partners'], ['Listings to review', listings, '/admin/listings'], ['Booking requests waiting on partners', requests, '/admin/bookings'], ['Unhandled messages', inbox, '/admin/inbox'], ['Open help cases', cases, '/admin/inbox'], ['Moments to moderate', moments, '/admin/moments'], ['Off-platform reports to invoice', reports, '/admin/commission']];
  return (
    <PortalShell eyebrow="Admin" title={<>Good to see you, <em className="text-ochre-700">{v.displayName ?? 'team'}</em></>} nav={adminNav} active="/admin" intro={`Signed in as ${v.role}${v.staffRole ? ` (${v.staffRole})` : ''}. Every action here is recorded in the audit log.`}>
      {denied && <p role="status" className="mb-6 rounded-[10px] bg-ochre-100 p-4 text-[0.9375rem] text-forest-900">Your staff role doesn’t include that area. Ask a super administrator if you need it.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([t, n, h]) => (
          <Link key={t} href={h} className="press block rounded-[var(--radius-panel)] bg-sand-100 p-6 hover:bg-sand-200"><p className="text-[2.25rem] font-semibold tabular-nums text-forest-900">{n}</p><p className="mt-1 text-[0.9375rem] text-charcoal-900">{t}</p></Link>
        ))}
      </div>
    </PortalShell>
  );
}
