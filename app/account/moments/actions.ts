'use server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, rateLimit, str } from '@/lib/guard';
import type { FormResult } from '@/app/account/actions';
import { eligibility, MOMENT_TERMS_VERSION, MARKETS } from '@/lib/moments';

export async function shareMoment(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireViewer('/account/moments');
  if (!(await rateLimit('moment', 5, 3600, v.id))) return { status: 'error', message: 'Too many submissions. Please try again later.' };
  const basis = str(fd, 'basis', 60);
  const el = await eligibility(v.id);
  const booking = basis.startsWith('b:') ? el.bookings.find((b) => b.reference === basis.slice(2)) : undefined;
  const invitation = basis.startsWith('i:') ? el.invitations.find((i) => i.id === basis.slice(2)) : undefined;
  if (!booking && !invitation) return { status: 'error', message: 'Choose the trip this moment is from.' };
  const display_name = str(fd, 'display_name', 60), place = str(fd, 'place', 120), description = str(fd, 'description', 1200), market = str(fd, 'market', 20);
  if (!display_name || place.length < 2) return { status: 'error', message: 'Add the name to show and where this was.' };
  if (fd.get('consent_publish') !== 'on' || fd.get('consent_people') !== 'on') return { status: 'error', message: 'Please confirm both consents to share.' };
  const files = fd.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0).slice(0, 4);
  if (!files.length) return { status: 'error', message: 'Add at least one photo.' };
  for (const f of files) {
    if (f.size > 15 * 1024 * 1024) return { status: 'error', message: 'Each photo must be 15 MB or smaller.' };
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(f.type)) return { status: 'error', message: 'Photos must be JPEG, PNG, WebP or HEIC.' };
  }
  const month = Number(str(fd, 'trip_month', 2)) || null, year = Number(str(fd, 'trip_year', 4)) || null;
  const sb = await supabaseServer();
  const { data: m, error } = await sb.from('moments').insert({
    user_id: v.id, booking_ref: booking?.reference ?? null, invitation_id: invitation?.id ?? null, display_name, place, description: description || null,
    market: MARKETS.includes(market) ? market : null, trip_month: month && month >= 1 && month <= 12 ? month : null, trip_year: year && year > 2000 && year < 2100 ? year : null,
    status: 'submitted', consent_publish: true, consent_people: true, consent_marketing: fd.get('consent_marketing') === 'on', consent_terms_version: MOMENT_TERMS_VERSION,
  }).select('id').single();
  if (error || !m) return { status: 'error', message: 'We couldn’t save your moment. Please try again.' };
  const admin = supabaseAdmin();
  let i = 0;
  for (const f of files) {
    // Re-encode: removes EXIF, including GPS location and camera serials, and normalises orientation.
    let out: Buffer;
    try { out = await sharp(Buffer.from(await f.arrayBuffer())).rotate().resize({ width: 3000, height: 3000, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toBuffer(); }
    catch { continue; }
    const path = `${v.id}/${m.id}/${randomUUID()}.jpg`;
    const { error: up } = await admin.storage.from('moments-private').upload(path, out, { contentType: 'image/jpeg' });
    if (up) continue;
    await admin.from('moment_images').insert({ moment_id: m.id, original_path: path, position: i, is_cover: i === 0, caption: null, alt: null });
    i++;
  }
  if (!i) { await admin.from('moments').delete().eq('id', m.id); return { status: 'error', message: 'We couldn’t read those photos. Try JPEG or PNG.' }; }
  await audit(v.id, 'share', 'moments', m.id);
  redirect('/account/moments?sent=1');
}

export async function withdrawMoment(fd: FormData) {
  const v = await requireViewer('/account/moments');
  const id = str(fd, 'id', 40);
  const sb = await supabaseServer();
  await sb.from('moments').update({ status: 'withdrawn' }).eq('id', id).eq('user_id', v.id);
  const admin = supabaseAdmin();
  const { data: imgs } = await admin.from('moment_images').select('public_path').eq('moment_id', id);
  const paths = (imgs ?? []).map((x) => x.public_path).filter(Boolean) as string[];
  if (paths.length) await admin.storage.from('public-media').remove(paths);
  await admin.from('moment_images').update({ public_path: null }).eq('moment_id', id);
  await audit(v.id, 'withdraw', 'moments', id);
  revalidatePath('/account/moments'); revalidatePath('/moments');
}
