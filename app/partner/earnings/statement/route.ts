import { NextResponse, type NextRequest } from 'next/server';
import { getViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';

const cell = (v: unknown) => { const s = String(v ?? ''); return /^[=+\-@]/.test(s) ? `"'${s.replace(/"/g, '""')}"` : /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const major = (m: number) => (m / 100).toFixed(2);

/** Monthly partner statement as CSV. Spreadsheet formula injection is neutralised. */
export async function GET(req: NextRequest) {
  const v = await getViewer();
  if (!v) return NextResponse.redirect(new URL('/sign-in?next=/partner/earnings', req.url));
  const month = req.nextUrl.searchParams.get('month') ?? '';
  if (!/^\d{4}-\d{2}$/.test(month)) return NextResponse.json({ error: 'month=YYYY-MM' }, { status: 400 });
  const sb = await supabaseServer();
  const { data: p } = await sb.from('partners').select('id, name').eq('owner_id', v.id).is('deleted_at', null).limit(1).maybeSingle();
  if (!p) return NextResponse.json({ error: 'not a partner' }, { status: 403 });
  const start = `${month}-01`; const end = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 1)).toISOString().slice(0, 10);
  const { data } = await sb.from('bookings').select('reference, created_at, start_date, listing_title, travellers, status, currency, gross_minor, pass_through_minor, commissionable_minor, commission_rate_bps, commission_minor, processing_fee_minor, processing_fee_policy, partner_net_minor, is_test').eq('partner_id', p.id).gte('created_at', start).lt('created_at', end).order('created_at');
  const head = ['Reference', 'Booked', 'Trip date', 'Listing', 'Travellers', 'Status', 'Currency', 'Gross', 'Pass-through (park fees etc.)', 'Commissionable', 'Commission rate %', 'Commission', 'Processing fee', 'Processing fee policy', 'Net to partner', 'Test'];
  const rows = (data ?? []).map((b) => [b.reference, b.created_at.slice(0, 10), b.start_date ?? '', b.listing_title, b.travellers, b.status, b.currency, major(b.gross_minor), major(b.pass_through_minor), major(b.commissionable_minor), (b.commission_rate_bps / 100).toFixed(2), major(b.commission_minor), major(b.processing_fee_minor), b.processing_fee_policy, major(b.partner_net_minor), b.is_test ? 'yes' : 'no']);
  const csv = [[`Statement for ${p.name}, ${month}`], head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  return new NextResponse(`﻿${csv}\r\n`, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="statement-${month}.csv"`, 'cache-control': 'private, no-store' } });
}
