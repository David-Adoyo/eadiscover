'use server';
import { randomUUID } from 'node:crypto';
import { sniffType } from '@/lib/sniff';
import { alertTeam, link } from '@/lib/email';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, rateLimit, str, toMinor } from '@/lib/guard';
import { parseDetails } from '@/lib/listingDetails';
import { missingColumn, withoutDetails } from '@/lib/dbCompat';
import { CHECK_LABELS, KINDS, MARKETS, PARTNER_TERMS_VERSION, PRODUCT_TYPES, requirePartner, requiredChecks } from '@/lib/partner';
import type { FormResult } from '@/app/account/actions';
import { checkFields } from '@/lib/contactGuard';
import { lowestTier, parseRoute, parseTiers, routeDays, routePlaces } from '@/lib/commerce/pricing';
import { placeKeys } from '@/lib/guides/placeIndex';
import { asPhotos, MAX_LISTING_PHOTOS, type ListingPhoto } from '@/lib/listingPhotos';

const err = (message: string): FormResult => ({ status: 'error', message });
const okMsg = (message: string): FormResult => ({ status: 'ok', message });
const has = <T extends readonly (readonly [string, string])[]>(list: T, v: string) => list.some(([k]) => k === v);
const url = (v: string) => (v === '' ? null : /^https?:\/\/[^\s]+\.[^\s]+$/.test(v) ? v : undefined);

export async function applyAsPartner(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireViewer('/partners/apply');
  if (fd.get('company')) return okMsg('Thank you.');
  if (!(await rateLimit('partner-apply', 3, 3600, v.id))) return err('Too many attempts. Please try again in an hour.');
  const name = str(fd, 'name', 120), kind = str(fd, 'kind'), market = str(fd, 'market'), base_place = str(fd, 'base_place', 120) || null;
  const website = url(str(fd, 'website', 300)), phone = str(fd, 'phone', 40) || null, licence_number = str(fd, 'licence_number', 80) || null, bio = str(fd, 'bio', 4000);
  if (name.length < 2) return err('Add your business or trading name.');
  if (!has(KINDS, kind) || !has(MARKETS, market)) return err('Choose what you offer and where you’re based.');
  if (website === undefined) return err('Website should start with https://');
  if (bio.length < 40) return err('Tell travellers a little more about you (at least a couple of sentences).');
  { const c = checkFields({ name, bio, base_place }, 'Your public profile'); if (c) return err(`${c} Your phone and website go in their own fields, which only our verification team sees.`); }
  if (fd.get('terms') !== 'on') return err('Please confirm the partner declaration.');
  const sb = await supabaseServer();
  const { data: existing } = await sb.from('partners').select('id').eq('owner_id', v.id).is('deleted_at', null).limit(1);
  if (existing?.length) redirect('/partner');
  const { data: p, error } = await sb.from('partners').insert({ owner_id: v.id, name, kind, market, base_place, website, phone, licence_number, bio, status: 'applied', terms_version: PARTNER_TERMS_VERSION, terms_accepted_at: new Date().toISOString() }).select('id').single();
  if (error || !p) return err('We couldn’t save your application. Please try again.');
  await sb.from('partner_checks').insert(requiredChecks(kind).map((check_type) => ({ partner_id: p.id, check_type, status: 'pending' })));
  const admin = supabaseAdmin();
  if (v.role === 'traveller') await admin.from('profiles').update({ role: 'partner' }).eq('id', v.id);
  await audit(v.id, 'apply', 'partners', p.id);
  alertTeam(`Partner application: ${name}`, `${name} (${kind}, ${market}) applied to become a partner.\nApplicant: ${v.email}\n\nReview: ${link('/admin/partners')}`, v.email ?? undefined);
  redirect('/partner?welcome=1');
}

export async function updatePartnerProfile(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { partner } = await requirePartner();
  const website = url(str(fd, 'website', 300));
  if (website === undefined) return err('Website should start with https://');
  const bio = str(fd, 'bio', 4000);
  if (bio.length < 40) return err('Your introduction should be at least a couple of sentences.');
  { const c = checkFields({ bio, base_place: str(fd, 'base_place', 120) }, 'Your public profile'); if (c) return err(`${c} Your phone and website go in their own fields, which only our verification team sees.`); }
  const sb = await supabaseServer();
  const { error } = await sb.from('partners').update({ bio, website, phone: str(fd, 'phone', 40) || null, base_place: str(fd, 'base_place', 120) || null, licence_number: str(fd, 'licence_number', 80) || null }).eq('id', partner.id);
  if (error) return err('We couldn’t save those changes.');
  revalidatePath('/partner');
  return okMsg('Profile saved.');
}

const EVIDENCE_TYPES: Record<string, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export async function uploadEvidence(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { viewer, partner } = await requirePartner();
  const check = str(fd, 'check_type', 40);
  const file = fd.get('file');
  if (!CHECK_LABELS[check]) return err('Unknown check.');
  if (!(file instanceof File) || file.size === 0) return err('Choose a file to upload.');
  if (file.size > 4 * 1024 * 1024) return err('Files must be 4 MB or smaller. Scan at a lower resolution or upload each page separately.');
  const ext = EVIDENCE_TYPES[file.type];
  if (!ext) return err('Upload a PDF, JPEG, PNG or WebP file.');
  if (!(await rateLimit('evidence', 30, 3600, viewer.id))) return err('Too many uploads. Please try again later.');
  const buf = Buffer.from(await file.arrayBuffer());
  if (sniffType(buf) !== file.type) return err('That file isn’t a real PDF or image. Upload the original document as a PDF, JPEG, PNG or WebP.');
  const admin = supabaseAdmin();
  const { data: row } = await admin.from('partner_checks').select('id, status').eq('partner_id', partner.id).eq('check_type', check).maybeSingle();
  if (row?.status === 'passed') return err('This check has already passed.');
  const path = `${partner.id}/${check}/${randomUUID()}.${ext}`;
  const { error } = await admin.storage.from('partner-evidence').upload(path, buf, { contentType: file.type, upsert: false });
  if (error) return err('Upload failed. Please try again.');
  if (row) await admin.from('partner_checks').update({ evidence_path: path, status: 'pending', decided_at: null }).eq('id', row.id);
  else await admin.from('partner_checks').insert({ partner_id: partner.id, check_type: check, evidence_path: path, status: 'pending' });
  await audit(viewer.id, 'upload_evidence', 'partner_checks', partner.id, { check });
  revalidatePath('/partner/verification');
  return okMsg(`${CHECK_LABELS[check]} uploaded. We’ll review it.`);
}

export async function submitForReview(): Promise<void> {
  const { viewer, partner } = await requirePartner();
  if (!['applied', 'changes_requested', 'expired'].includes(partner.status)) redirect('/partner/verification');
  const admin = supabaseAdmin();
  await admin.from('partners').update({ status: 'in_review' }).eq('id', partner.id).in('status', ['applied', 'changes_requested', 'expired']);
  await audit(viewer.id, 'submit_for_review', 'partners', partner.id);
  alertTeam(`Ready for verification: ${partner.name}`, `${partner.name} has sent their documents for review.\n\nReview: ${link('/admin/partners')}`);
  revalidatePath('/partner', 'layout');
  redirect('/partner/verification?sent=1');
}

const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 80);

const json = (fd: FormData, k: string): unknown => { try { return JSON.parse(String(fd.get(k) ?? '[]').slice(0, 200_000)); } catch { return []; } };

export async function saveListing(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { viewer, partner } = await requirePartner();
  const id = str(fd, 'id', 40);
  const title = str(fd, 'title', 140), summary = str(fd, 'summary', 400), body = str(fd, 'body', 8000);
  const product_type = str(fd, 'product_type'), booking_mode = str(fd, 'booking_mode'), market = str(fd, 'market'), category_slug = str(fd, 'category_slug', 40);
  const currency = str(fd, 'currency', 3);
  const price = toMinor(str(fd, 'price', 20)), pass = toMinor(str(fd, 'pass_through', 20) || '0');
  if (title.length < 4) return err('Give the listing a title of at least four characters.');
  {
    const c = checkFields({
      title, summary, body, itinerary: JSON.stringify(json(fd, 'itinerary') ?? ''),
      ...Object.fromEntries(['pass_through_note', 'price_excludes', 'price_includes', 'departure_point', 'cancellation_policy', 'duration_label'].map((k) => [k, str(fd, k, 2000)])),
      // "Good to know" and responsible-travel answers are public too, so they get the same contact filter.
      ...Object.fromEntries([...fd.keys()].filter((k) => k.startsWith('d_')).map((k) => [k, fd.getAll(k).map(String).join(' ').slice(0, 2000)])),
    }, 'Listings');
    if (c) return err(c);
  }
  if (!has(PRODUCT_TYPES, product_type) || !has(MARKETS, market) || !category_slug) return err('Choose a type, a country and a category.');
  if (!['enquire', 'request', 'instant'].includes(booking_mode)) return err('Choose how travellers book.');
  if (!['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'].includes(currency)) return err('Choose a currency.');
  if (pass == null || (price != null && pass > price)) return err('Park fees and permits can’t be more than the full price.');
  const capacity = Number(str(fd, 'capacity', 4)) || null;
  const route = parseRoute(json(fd, 'itinerary'), placeKeys);
  if ('error' in route) return err(route.error);
  const rawTiers = json(fd, 'price_tiers');
  const tiers = parseTiers(Array.isArray(rawTiers) ? rawTiers.map((t) => ({ ...t, price: toMinor(String(t?.price ?? '')), park: toMinor(String(t?.park || '0')) })) : []);
  if ('error' in tiers) return err(tiers.error);
  const low = lowestTier(tiers.tiers);
  if (booking_mode !== 'enquire' && price == null && !low) return err('Add a price per person to accept bookings.');
  const destination_slug = placeKeys.has(str(fd, 'destination_slug', 80)) ? str(fd, 'destination_slug', 80) : null;
  const row = {
    title, summary: summary || null, body: body || null, product_type, booking_mode, market, category_slug, currency,
    destination_slug, duration_label: str(fd, 'duration_label', 60) || null,
    from_price_minor: low ? low.price : price, pass_through_minor: low ? low.park : pass, pass_through_note: str(fd, 'pass_through_note', 400) || null,
    itinerary: route.stops, places: routePlaces(route.stops, destination_slug), price_tiers: tiers.tiers, duration_days: routeDays(route.stops),
    price_excludes: str(fd, 'price_excludes', 1000) || null, departure_point: str(fd, 'departure_point', 120) || null,
    price_includes: str(fd, 'price_includes', 1000) || null, cancellation_policy: str(fd, 'cancellation_policy', 2000) || null,
    capacity: capacity && capacity > 0 && capacity <= 500 ? capacity : null,
    // Two types share some field names (service_area), so take the first filled value.
    details: parseDetails((k) => fd.getAll(k).map(String).find((x) => x.trim()) ?? '', product_type),
  };
  const sb = await supabaseServer();
  if (id) {
    const { data: cur } = await sb.from('listings').select('status').eq('id', id).eq('partner_id', partner.id).maybeSingle();
    if (!cur) return err('Listing not found.');
    // Changes to a live listing go back to our editors before travellers see them.
    const relist = cur.status === 'published';
    let { error } = await sb.from('listings').update(relist ? { ...row, status: 'in_review' } : row).eq('id', id).eq('partner_id', partner.id);
    if (error && missingColumn(error)) ({ error } = await sb.from('listings').update(withoutDetails(relist ? { ...row, status: 'in_review' } : row)).eq('id', id).eq('partner_id', partner.id));
    if (error) return err('We couldn’t save the listing.');
    revalidatePath(`/partner/listings/${id}`);
    return okMsg(relist ? 'Saved and sent for review. It will be live again once approved.' : 'Listing saved.');
  }
  const newRow = { ...row, partner_id: partner.id, slug: `${slugify(title)}-${randomUUID().slice(0, 6)}`, status: 'draft' };
  let { data, error } = await sb.from('listings').insert(newRow).select('id').single();
  if (error && missingColumn(error)) ({ data, error } = await sb.from('listings').insert(withoutDetails(newRow)).select('id').single());
  if (error || !data) return err('We couldn’t create the listing.');
  await audit(viewer.id, 'create', 'listings', data.id);
  redirect(`/partner/listings/${data.id}?created=1`);
}

export async function setListingStatus(fd: FormData): Promise<void> {
  const { partner } = await requirePartner();
  const id = str(fd, 'id', 40), to = str(fd, 'to', 20);
  if (!['in_review', 'paused', 'draft', 'archived'].includes(to)) return;
  const sb = await supabaseServer();
  const { data: l } = await sb.from('listings').select('status').eq('id', id).eq('partner_id', partner.id).maybeSingle();
  if (!l) return;
  const allowed: Record<string, string[]> = { in_review: ['draft', 'paused'], paused: ['published'], draft: ['in_review'], archived: ['draft', 'paused', 'in_review'] };
  if (!allowed[to]!.includes(l.status)) return;
  await sb.from('listings').update({ status: to }).eq('id', id);
  revalidatePath(`/partner/listings/${id}`);
  revalidatePath('/partner/listings');
}

export async function addAvailability(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { partner } = await requirePartner();
  const listing_id = str(fd, 'listing_id', 40), start_date = str(fd, 'start_date', 10), end_date = str(fd, 'end_date', 10) || null;
  const seats = Number(str(fd, 'seats', 4));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start_date) || start_date < new Date().toISOString().slice(0, 10)) return err('Choose a start date from today onwards.');
  if (end_date && end_date < start_date) return err('End date must be after the start date.');
  if (!Number.isInteger(seats) || seats < 1 || seats > 500) return err('Seats must be between 1 and 500.');
  const sb = await supabaseServer();
  const { data: l } = await sb.from('listings').select('id').eq('id', listing_id).eq('partner_id', partner.id).maybeSingle();
  if (!l) return err('Listing not found.');
  const price = str(fd, 'price', 20), pass = str(fd, 'pass_through', 20);
  const { error } = await sb.from('availability').upsert({ listing_id, start_date, end_date, seats, price_minor: price ? toMinor(price) : null, pass_through_minor: pass ? toMinor(pass) : null }, { onConflict: 'listing_id,start_date' });
  if (error) return err('We couldn’t save that date.');
  revalidatePath(`/partner/listings/${listing_id}`);
  return okMsg('Date saved.');
}

export async function removeAvailability(fd: FormData): Promise<void> {
  await requirePartner();
  const sb = await supabaseServer();
  const id = str(fd, 'id', 40), listing = str(fd, 'listing_id', 40);
  await sb.from('availability').delete().eq('id', id);
  revalidatePath(`/partner/listings/${listing}`);
}

export async function reportOffPlatform(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { viewer, partner } = await requirePartner();
  const enquiry_ref = str(fd, 'enquiry_ref', 120), confirmed_on = str(fd, 'confirmed_on', 10), currency = str(fd, 'currency', 3);
  const gross = toMinor(str(fd, 'gross', 20)), pass = toMinor(str(fd, 'pass_through', 20) || '0');
  if (enquiry_ref.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(confirmed_on)) return err('Add the enquiry reference and the date you confirmed it.');
  if (gross == null || pass == null || pass > gross) return err('Check the amounts: park fees can’t exceed the total.');
  const { error } = await supabaseAdmin().from('offplatform_reports').insert({ partner_id: partner.id, enquiry_ref, confirmed_on, currency, gross_minor: gross, pass_through_minor: pass, note: str(fd, 'note', 2000) || null, created_by: viewer.id });
  if (error) return err('We couldn’t save the report.');
  await audit(viewer.id, 'report', 'offplatform_reports', partner.id, { enquiry_ref });
  revalidatePath('/partner/earnings');
  return okMsg('Reported. We’ll issue a commission invoice for it.');
}

export async function decideBooking(fd: FormData): Promise<void> {
  const { viewer } = await requirePartner();
  const { decideRequest } = await import('@/lib/commerce/bookings');
  await decideRequest(viewer.id, str(fd, 'id', 40), fd.get('accept') === '1');
  revalidatePath('/partner/bookings');
}

export async function completeBooking(fd: FormData): Promise<void> {
  const { viewer } = await requirePartner();
  const { markCompleted } = await import('@/lib/commerce/bookings');
  await markCompleted(viewer.id, str(fd, 'id', 40), false);
  revalidatePath('/partner/bookings');
}

// ── Trip photos ─────────────────────────────────────────────────────────
async function ownListing(id: string) {
  const { partner } = await requirePartner();
  const sb = await supabaseServer();
  const { data } = await sb.from('listings').select('id, status, photos').eq('id', id).eq('partner_id', partner.id).is('deleted_at', null).maybeSingle();
  return data ? { sb, l: data as { id: string; status: string; photos: unknown } } : null;
}
/** Photo changes on a live trip go back to our editors, like any other change. */
async function savePhotos(sb: Awaited<ReturnType<typeof supabaseServer>>, l: { id: string; status: string }, photos: ListingPhoto[]) {
  const relist = l.status === 'published';
  const { error } = await sb.from('listings').update(relist ? { photos, status: 'in_review' } : { photos }).eq('id', l.id);
  revalidatePath(`/partner/listings/${l.id}`);
  return { error, relist };
}

export async function uploadListingPhotos(_p: FormResult, fd: FormData): Promise<FormResult> {
  const { viewer } = await requirePartner();
  if (!(await rateLimit('listing-photos', 30, 3600, viewer.id))) return err('Too many uploads. Please try again in a while.');
  const own = await ownListing(str(fd, 'listing_id', 40));
  if (!own) return err('Listing not found.');
  if (fd.get('rights') !== 'on') return err('Confirm you own these photos or have permission to use them.');
  const current = asPhotos(own.l.photos);
  const files = fd.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return err('Choose at least one photo.');
  if (current.length + files.length > MAX_LISTING_PHOTOS) return err(`A trip can have up to ${MAX_LISTING_PHOTOS} photos. Remove some first.`);
  const sharp = (await import('sharp')).default;
  const admin = supabaseAdmin();
  const added: ListingPhoto[] = [];
  for (const f of files) {
    if (f.size > 4.5 * 1024 * 1024) return err('Each photo must be under 4.5 MB.');
    let out: { data: Buffer; info: { width: number; height: number } };
    try {
      // Re-encoding drops EXIF (including GPS) and anything hidden in the file.
      out = await sharp(Buffer.from(await f.arrayBuffer())).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    } catch { return err(`“${f.name.slice(0, 60)}” isn’t a photo we can read. Use JPEG, PNG or WebP.`); }
    if (out.info.width < 800 && out.info.height < 800) return err(`“${f.name.slice(0, 60)}” is too small. Use photos at least 1200 pixels wide.`);
    const path = `listings/${own.l.id}/${randomUUID()}.webp`;
    const { error } = await admin.storage.from('public-media').upload(path, out.data, { contentType: 'image/webp', cacheControl: '31536000' });
    if (error) return err('We couldn’t store a photo. Please try again.');
    added.push({ path, w: out.info.width, h: out.info.height, alt: '' });
  }
  const { error, relist } = await savePhotos(own.sb, own.l, [...current, ...added]);
  if (error) { await admin.storage.from('public-media').remove(added.map((a) => a.path)); return err('We couldn’t save the photos.'); }
  await audit(viewer.id, 'photos_added', 'listings', own.l.id, { count: added.length });
  return okMsg(`${added.length} photo${added.length === 1 ? '' : 's'} added. Add a short description to each${relist ? '. The trip will be live again once our editors approve the change' : ''}.`);
}

export async function editListingPhoto(fd: FormData): Promise<void> {
  const own = await ownListing(str(fd, 'listing_id', 40));
  if (!own) return;
  const photos = asPhotos(own.l.photos);
  const i = photos.findIndex((p) => p.path === str(fd, 'path', 200));
  if (i < 0) return;
  const op = str(fd, 'op', 10);
  if (op === 'alt') photos[i] = { ...photos[i]!, alt: str(fd, 'alt', 200) };
  else if (op === 'cover') photos.unshift(...photos.splice(i, 1));
  else if (op === 'left' && i > 0) [photos[i - 1], photos[i]] = [photos[i]!, photos[i - 1]!];
  else if (op === 'right' && i < photos.length - 1) [photos[i + 1], photos[i]] = [photos[i]!, photos[i + 1]!];
  else if (op === 'delete') {
    const [gone] = photos.splice(i, 1);
    const { error } = await savePhotos(own.sb, own.l, photos);
    if (!error) await supabaseAdmin().storage.from('public-media').remove([gone!.path]);
    return;
  } else return;
  await savePhotos(own.sb, own.l, photos);
}
