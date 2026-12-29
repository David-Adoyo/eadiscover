import { NextResponse, type NextRequest } from 'next/server';
import { getViewer, viewerCan } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit } from '@/lib/guard';

/** Staff-only: open a partner's verification document through a 60-second signed link. */
export async function GET(req: NextRequest) {
  const v = await getViewer();
  if (!viewerCan(v, 'evidence')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const path = req.nextUrl.searchParams.get('path') ?? '';
  if (!/^[0-9a-f-]{36}\/[a-z_]+\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/.test(path)) return NextResponse.json({ error: 'bad path' }, { status: 400 });
  const { data } = await supabaseAdmin().storage.from('partner-evidence').createSignedUrl(path, 60);
  if (!data) return NextResponse.json({ error: 'not found' }, { status: 404 });
  await audit(v!.id, 'view_evidence', 'partner_checks', path.split('/')[0]!, { check: path.split('/')[1] });
  return NextResponse.redirect(data.signedUrl);
}
