import { NextResponse, type NextRequest } from 'next/server';
import { getViewer, viewerCan } from '@/lib/auth';
import { cleanFilter, financeReport, toCsv } from '@/lib/finance';
import { audit } from '@/lib/guard';

/** Finance staff only: the filtered bookings as CSV. Every download is logged. */
export async function GET(req: NextRequest) {
  const v = await getViewer();
  if (!viewerCan(v, 'finance')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const f = cleanFilter(Object.fromEntries(req.nextUrl.searchParams));
  const { rows } = await financeReport(f);
  await audit(v!.id, 'finance_export', 'bookings', 'report', { ...f, rows: rows.length });
  const name = `ead-bookings-${f.from ?? 'start'}-to-${f.to ?? new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse('\uFEFF' + toCsv(rows), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${name}"`, 'cache-control': 'no-store' } });
}
