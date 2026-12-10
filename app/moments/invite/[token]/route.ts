import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getViewer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, rateLimit } from '@/lib/guard';

/** Redeem a single-use invitation. Only its sha256 hash is stored; the link is consumed on first use. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const v = await getViewer();
  const here = `/moments/invite/${token}`;
  if (!v) return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(here)}`, req.url));
  if (!(await rateLimit('invite', 10, 3600, v.id))) return NextResponse.redirect(new URL('/account/moments?invite=limit', req.url));
  if (!/^[\w-]{20,64}$/.test(token)) return NextResponse.redirect(new URL('/account/moments?invite=invalid', req.url));
  const db = supabaseAdmin();
  const hash = createHash('sha256').update(token).digest('hex');
  const { data: inv } = await db.from('moment_invitations').select('id, email, expires_at, used_at, used_by, revoked_at').eq('token_hash', hash).maybeSingle();
  if (inv?.used_by === v.id) return NextResponse.redirect(new URL('/account/moments', req.url));
  const valid = inv && !inv.used_at && !inv.revoked_at && new Date(inv.expires_at) > new Date() && (!inv.email || inv.email.toLowerCase() === v.email.toLowerCase());
  if (!valid) return NextResponse.redirect(new URL('/account/moments?invite=invalid', req.url));
  const { data: claimed } = await db.from('moment_invitations').update({ used_at: new Date().toISOString(), used_by: v.id }).eq('id', inv.id).is('used_at', null).select('id');
  if (!claimed?.length) return NextResponse.redirect(new URL('/account/moments?invite=invalid', req.url));
  await audit(v.id, 'redeem', 'moment_invitations', inv.id);
  return NextResponse.redirect(new URL('/account/moments?invite=ok', req.url));
}
