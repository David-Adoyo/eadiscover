'use server';
import { createHash, randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import sharp from 'sharp';
import { requireStaff } from '@/lib/auth';
import { STAFF_ROLES } from '@/lib/staff';
import { submissionRef } from '@/lib/store';
import { sendLater } from '@/lib/email';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { audit, notify, str, toMinor } from '@/lib/guard';
import { paymentsLive } from '@/lib/payments';
import { markCompleted, refundBooking } from '@/lib/commerce/bookings';
import { pct } from '@/lib/commerce/commission';
import { rateFor } from '@/lib/commerce/server';
import type { FormResult } from '@/app/account/actions';

const ok = (message: string): FormResult => ({ status: 'ok', message });
const bad = (message: string): FormResult => ({ status: 'error', message });
const db = () => supabaseAdmin();

// ── Partners ────────────────────────────────────────────────────────────
export async function decideCheck(fd: FormData) {
  const v = await requireStaff('evidence');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 10), partner = str(fd, 'partner_id', 40);
  if (!['passed', 'failed', 'waived', 'pending'].includes(status)) return;
  await db().from('partner_checks').update({ status, note: str(fd, 'note', 600) || null, reviewer_id: v.id, decided_at: status === 'pending' ? null : new Date().toISOString(), expires_on: str(fd, 'expires_on', 10) || null }).eq('id', id);
  await audit(v.id, `check_${status}`, 'partner_checks', id);
  revalidatePath(`/admin/partners/${partner}`);
}

/** A public profile address for a verified partner, e.g. /experts/savanna-trails-ltd. */
async function uniquePartnerSlug(name: string) {
  const base = name.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'partner';
  for (let i = 0; i < 50; i++) {
    const slug = i ? `${base}-${i + 1}` : base;
    const { count } = await db().from('partners').select('id', { count: 'exact', head: true }).eq('slug', slug);
    if (!count) return slug;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function setPartnerStatus(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireStaff('partners');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 20), note = str(fd, 'note', 2000) || null;
  if (!['in_review', 'changes_requested', 'verifying', 'verified', 'rejected', 'suspended', 'expired'].includes(status)) return bad('Choose a status.');
  const { data: p } = await db().from('partners').select('id, owner_id, name, founding_partner_until').eq('id', id).maybeSingle();
  if (!p) return bad('Partner not found.');
  if (status === 'verified') {
    const { data: open } = await db().from('partner_checks').select('check_type').eq('partner_id', id).not('status', 'in', '(passed,waived)');
    if (open?.length) return bad(`Pass or waive every check first (${open.length} open).`);
  }
  const patch: Record<string, unknown> = { status, review_note: note };
  if (status === 'verified' && fd.get('founding') === 'on' && !p.founding_partner_until) {
    const { data: s } = await db().from('platform_settings').select('founding_partner_cap, founding_months').single();
    const { count } = await db().from('partners').select('id', { count: 'exact', head: true }).not('founding_partner_until', 'is', null);
    if (s?.founding_partner_cap != null && (count ?? 0) >= s.founding_partner_cap) return bad(`The founding-partner programme is full (${s.founding_partner_cap}).`);
    const until = new Date(); until.setUTCMonth(until.getUTCMonth() + (s?.founding_months ?? 12));
    patch.founding_partner_until = until.toISOString().slice(0, 10);
  }
  if (status === 'verified') {
    const { data: cur } = await db().from('partners').select('slug').eq('id', id).single();
    if (!cur?.slug) patch.slug = await uniquePartnerSlug(p.name);
  }
  const { error } = await db().from('partners').update(patch).eq('id', id);
  if (error) return bad('Could not update the partner.');
  if (['suspended', 'rejected'].includes(status)) await db().from('listings').update({ status: 'paused' }).eq('partner_id', id).eq('status', 'published');
  await audit(v.id, `partner_${status}`, 'partners', id, { note });
  await notify(p.owner_id, 'partner', status === 'verified' ? 'You’re verified on East Africa Discover' : `Your partner status: ${status.replace('_', ' ')}`, '/partner/verification');
  revalidatePath(`/admin/partners/${id}`);
  return ok('Partner updated.');
}

// ── Listings ────────────────────────────────────────────────────────────
export async function reviewListing(fd: FormData) {
  const v = await requireStaff('listings');
  const id = str(fd, 'id', 40), to = str(fd, 'to', 20), note = str(fd, 'note', 2000) || null;
  if (!['published', 'draft', 'paused', 'archived'].includes(to)) return;
  const { data: l } = await db().from('listings').select('id, title, slug, places, partner_id, partners!inner(status, owner_id)').eq('id', id).maybeSingle();
  const p = l?.partners as unknown as { status: string; owner_id: string } | undefined;
  if (!l || !p) return;
  if (to === 'published' && p.status !== 'verified') redirect(`/admin/listings?err=unverified`);
  await db().from('listings').update({ status: to, review_note: note }).eq('id', id);
  await audit(v.id, `listing_${to}`, 'listings', id, { note });
  await notify(p.owner_id, 'listing', to === 'published' ? `“${l.title}” is live` : `“${l.title}”: ${to === 'draft' ? 'changes requested' : to}`, `/partner/listings/${id}`);
  revalidatePath('/admin/listings');
  // Destination pages are cached; show or hide this trip on them straight away.
  for (const k of (l.places as string[] | null) ?? []) revalidatePath(`/destinations/${k}`);
  revalidatePath(`/listings/${l.slug}`);
}

// ── Inbox ───────────────────────────────────────────────────────────────
export async function markHandled(fd: FormData) {
  const v = await requireStaff('inbox');
  const id = Number(str(fd, 'id', 20));
  const at = new Date().toISOString();
  const { error } = await db().from('submissions').update({ handled_at: at, status: 'closed' }).eq('id', id);
  if (error) await db().from('submissions').update({ handled_at: at }).eq('id', id); // before the workflow migration
  await audit(v.id, 'handled', 'submissions', String(id));
  revalidatePath('/admin/inbox');
}
export async function setCaseStatus(fd: FormData) {
  const v = await requireStaff('inbox');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 10);
  if (!['open', 'waiting', 'resolved'].includes(status)) return;
  await db().from('support_cases').update({ status, assignee_id: v.id }).eq('id', id);
  await audit(v.id, `case_${status}`, 'support_cases', id);
  revalidatePath('/admin/inbox');
}

// ── Bookings ────────────────────────────────────────────────────────────
export async function adminRefund(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireStaff('refunds');
  const retained = toMinor(str(fd, 'retained', 20) || '0');
  const reason = str(fd, 'reason', 400);
  if (retained == null) return bad('Enter the amount the partner keeps (0 for a full refund).');
  if (reason.length < 5) return bad('Add a reason for the refund.');
  const r = await refundBooking(v.id, str(fd, 'id', 40), retained, reason);
  revalidatePath('/admin/bookings');
  return 'error' in r ? bad(r.error!) : ok('Refund issued (test mode).');
}
export async function adminComplete(fd: FormData) {
  const v = await requireStaff('bookings');
  await markCompleted(v.id, str(fd, 'id', 40), true);
  revalidatePath('/admin/bookings');
}

// ── Commission ──────────────────────────────────────────────────────────
export async function updateSettings(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireStaff('settings');
  if (v.role !== 'admin') return bad('Only admins can change commission settings.');
  const n = (k: string) => (str(fd, k, 8) === '' ? null : Number(str(fd, k, 8)));
  const policy = str(fd, 'processing_fee_policy', 20);
  if (!['absorbed', 'passed_to_partner'].includes(policy)) return bad('Choose a processing-fee policy.');
  const patch = {
    processing_fee_policy: policy, processing_fee_bps: Math.round((n('processing_fee_pct') ?? 0) * 100), founding_partner_cap: n('founding_partner_cap'),
    founding_rate_bps: Math.round((n('founding_rate_pct') ?? 10) * 100), founding_months: n('founding_months') ?? 12, founding_notice_days: n('founding_notice_days'),
    offplatform_reporting_days: n('offplatform_reporting_days'), launch_period_ends: str(fd, 'launch_period_ends', 10) || null, updated_by: v.id, updated_at: new Date().toISOString(),
  };
  const { error } = await db().from('platform_settings').update(patch).eq('id', true);
  if (error) return bad('Some values are out of range.');
  await audit(v.id, 'update', 'platform_settings', 'settings', patch);
  revalidatePath('/admin/commission');
  return ok('Settings saved.');
}

export async function addRule(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireStaff('commission');
  // Finance staff and super administrators (checked by requireStaff('commission')) may add rules.
  const scope = str(fd, 'scope', 10), rate = Number(str(fd, 'rate_pct', 6)), from = str(fd, 'effective_from', 10), to = str(fd, 'effective_to', 10) || null, reason = str(fd, 'reason', 400);
  if (!['default', 'partner', 'listing'].includes(scope)) return bad('Choose what the rate applies to.');
  if (!Number.isFinite(rate) || rate < 0 || rate > 50) return bad('Rates must be between 0% and 50%.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return bad('Choose the date the rate starts.');
  if (to && to <= from) return bad('The end date must be after the start date.');
  if (scope !== 'default' && reason.length < 5) return bad('Overrides need a reason.');
  const row: Record<string, unknown> = { scope, rate_bps: Math.round(rate * 100), effective_from: from, effective_to: to, reason: reason || 'Rate change', created_by: v.id };
  if (scope === 'default') { row.product_type = str(fd, 'product_type', 20); row.phase = str(fd, 'phase', 10) === 'target' ? 'target' : 'launch'; }
  else { row.phase = 'override'; row[scope === 'partner' ? 'partner_id' : 'listing_id'] = str(fd, 'target_id', 40); }
  const { data, error } = await db().from('commission_rules').insert(row).select('id').single();
  if (error || !data) return bad('Could not save the rate. Check the partner or listing ID.');
  await audit(v.id, 'rate_change', 'commission_rules', String(data.id), row);
  revalidatePath('/admin/commission');
  return ok('Rate saved. Existing bookings keep the rate they were booked at.');
}

export async function setReportStatus(fd: FormData) {
  const v = await requireStaff('finance');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 12);
  if (!['invoiced', 'disputed', 'flagged'].includes(status)) return;
  const { data: r } = await db().from('offplatform_reports').select('*, partners!inner(founding_partner_until)').eq('id', id).maybeSingle();
  if (!r) return;
  if (status === 'invoiced' && r.status !== 'invoiced') {
    const rate = await rateFor({ productType: 'safari', partnerId: r.partner_id, listingId: '', foundingUntil: (r.partners as unknown as { founding_partner_until: string | null }).founding_partner_until });
    const amount = pct(r.gross_minor - r.pass_through_minor, rate.rateBps);
    await db().from('commission_entries').insert({ partner_id: r.partner_id, kind: 'offplatform', amount_minor: amount, currency: r.currency, rate_bps: rate.rateBps, note: `Off-platform: ${r.enquiry_ref}`, created_by: v.id });
  }
  await db().from('offplatform_reports').update({ status, flagged_by_staff: status === 'flagged' || r.flagged_by_staff }).eq('id', id);
  await audit(v.id, `offplatform_${status}`, 'offplatform_reports', id);
  revalidatePath('/admin/commission');
}

// ── Moments ─────────────────────────────────────────────────────────────
export async function moderateMoment(fd: FormData) {
  const v = await requireStaff('moments');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 20), note = str(fd, 'note', 1000) || null;
  if (!['approved', 'changes_requested', 'rejected', 'removed'].includes(status)) return;
  const admin = db();
  const { data: m } = await admin.from('moments').select('id, user_id, moment_images(id, original_path, public_path, position)').eq('id', id).maybeSingle();
  if (!m) return;
  const images = (m.moment_images ?? []) as { id: string; original_path: string; public_path: string | null; position: number }[];
  if (status === 'approved') {
    for (const im of images) {
      if (im.public_path) continue;
      const { data: file } = await admin.storage.from('moments-private').download(im.original_path);
      if (!file) continue;
      const out = await sharp(Buffer.from(await file.arrayBuffer())).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      const path = `moments/${m.id}/${im.id}.webp`;
      await admin.storage.from('public-media').upload(path, out, { contentType: 'image/webp', upsert: true });
      await admin.from('moment_images').update({ public_path: path }).eq('id', im.id);
    }
  } else {
    const paths = images.map((i) => i.public_path).filter(Boolean) as string[];
    if (paths.length) await admin.storage.from('public-media').remove(paths);
    await admin.from('moment_images').update({ public_path: null }).eq('moment_id', m.id);
  }
  const alt = str(fd, 'alt', 240);
  if (alt) await admin.from('moment_images').update({ alt }).eq('moment_id', m.id).eq('position', 0);
  await admin.from('moments').update({ status, moderator_note: note, featured: status === 'approved' && fd.get('featured') === 'on', published_at: status === 'approved' ? new Date().toISOString() : null }).eq('id', id);
  await audit(v.id, `moment_${status}`, 'moments', id, { note });
  await notify(m.user_id, 'moment', status === 'approved' ? 'Your moment is published' : `Your moment: ${status.replace('_', ' ')}`, '/account/moments');
  revalidatePath('/admin/moments'); revalidatePath('/moments');
}

export async function issueInvitation(_p: FormResult & { link?: string }, fd: FormData): Promise<FormResult & { link?: string }> {
  const v = await requireStaff('moments');
  const days = Math.min(Math.max(Number(str(fd, 'days', 3)) || 30, 1), 90);
  const email = str(fd, 'email', 200).toLowerCase() || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad('That email doesn’t look right.');
  const token = randomBytes(24).toString('base64url');
  const { data, error } = await db().from('moment_invitations').insert({ token_hash: createHash('sha256').update(token).digest('hex'), email, issued_by: v.id, expires_at: new Date(Date.now() + days * 86_400_000).toISOString() }).select('id').single();
  if (error || !data) return bad('Could not create the invitation.');
  await audit(v.id, 'issue', 'moment_invitations', data.id, { email: email ? 'set' : 'none', days });
  revalidatePath('/admin/moments');
  return { status: 'ok', message: `Invitation created. Copy the link now: it is shown only once and expires in ${days} days.`, link: `/moments/invite/${token}` };
}

export async function revokeInvitation(fd: FormData) {
  const v = await requireStaff('moments');
  const id = str(fd, 'id', 40);
  await db().from('moment_invitations').update({ revoked_at: new Date().toISOString() }).eq('id', id).is('used_at', null);
  await audit(v.id, 'revoke', 'moment_invitations', id);
  revalidatePath('/admin/moments');
}

// ── Users ───────────────────────────────────────────────────────────────
export async function setRole(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireStaff('users');
  if (v.role !== 'admin') return bad('Only admins can change roles.');
  const email = str(fd, 'email', 200).toLowerCase(), role = str(fd, 'role', 12);
  if (!['traveller', 'partner', 'editor', 'admin'].includes(role)) return bad('Choose a role.');
  const { data: list } = await db().auth.admin.listUsers({ page: 1, perPage: 1000 });
  const u = list?.users.find((x) => x.email?.toLowerCase() === email);
  if (!u) return bad('No account with that email. They need to sign in once first.');
  if (u.id === v.id && role !== 'admin') return bad('You can’t remove your own admin role.');
  const staffRole = str(fd, 'staff_role', 20) || null;
  if (staffRole && !STAFF_ROLES.some(([k]) => k === staffRole)) return bad('Choose a staff role.');
  if (u.id === v.id && staffRole && staffRole !== 'super') return bad('You can’t narrow your own role. Ask another super administrator.');
  await db().from('profiles').update({ role }).eq('id', u.id);
  let note = '';
  if (role === 'admin' || role === 'editor') {
    const { error } = await db().from('profiles').update({ staff_role: staffRole }).eq('id', u.id);
    if (error) note = ' Staff roles switch on once database change 20261229000200 is run.';
  }
  await audit(v.id, 'role_change', 'profiles', u.id, { role, staff_role: staffRole });
  revalidatePath('/admin/users');
  return ok(`Role updated to ${role}${staffRole ? ` (${STAFF_ROLES.find(([k]) => k === staffRole)![1]})` : ''}.${note}`);
}

const STATUS_MAIL: Record<string, { subject: string; body: string }> = {
  under_review: { subject: 'We’re looking at your trip request', body: 'A member of our team is reading your request and checking which partners and seasons fit.' },
  awaiting_customer: { subject: 'We need a little more from you', body: 'We need a few more details before we can plan your trip. Look out for our questions, or reply to this email with anything you’d like us to know.' },
  preparing_proposal: { subject: 'We’re preparing your proposal', body: 'We’re putting together a route and prices with verified local partners.' },
  proposal_sent: { subject: 'Your proposal has been sent', body: 'We’ve sent your trip proposal. Nothing is booked until you decide.' },
};

const SUB_STATUSES = ['new', 'under_review', 'awaiting_customer', 'preparing_proposal', 'proposal_sent', 'converted', 'closed'] as const;

/** Enquiry workflow: status, assignee and private notes (needs migration 20261229000100). */
export async function setSubmissionStatus(fd: FormData) {
  const v = await requireStaff('inbox');
  const id = Number(str(fd, 'id', 20));
  const status = str(fd, 'status', 30) as (typeof SUB_STATUSES)[number];
  if (!Number.isInteger(id) || !SUB_STATUSES.includes(status)) return;
  const { data: row, error } = await db().from('submissions').update({ status, handled_at: status === 'closed' ? new Date().toISOString() : null }).eq('id', id).select('email, name, kind').maybeSingle();
  if (!error) await audit(v.id, `status:${status}`, 'submissions', String(id));
  // Tell the traveller, when staff ticked the box and the status means something to them.
  const msg = STATUS_MAIL[status];
  if (!error && row && msg && fd.get('notify') === 'on') {
    const ref = submissionRef(id);
    sendLater({ to: row.email, subject: `${msg.subject} (${ref})`, heading: { kicker: 'Trip request', title: msg.subject }, text: `Hello${row.name ? ` ${row.name}` : ''},\n\n${msg.body}\n\nYour reference: ${ref}. Reply to this email if you have questions.` });
    await audit(v.id, 'status_email', 'submissions', String(id), { status });
  }
  revalidatePath('/admin/inbox');
}
export async function assignSubmission(fd: FormData) {
  const v = await requireStaff('inbox');
  const id = Number(str(fd, 'id', 20));
  const me = str(fd, 'to', 10) === 'me';
  if (!Number.isInteger(id)) return;
  const { error } = await db().from('submissions').update({ assigned_to: me ? v.id : null }).eq('id', id);
  if (!error) await audit(v.id, me ? 'assigned' : 'unassigned', 'submissions', String(id));
  revalidatePath('/admin/inbox');
}
export async function addSubmissionNote(fd: FormData) {
  const v = await requireStaff('inbox');
  const id = Number(str(fd, 'id', 20));
  const body = str(fd, 'body', 4000);
  if (!Number.isInteger(id) || !body) return;
  const { error } = await db().from('submission_notes').insert({ submission_id: id, author_id: v.id, body });
  if (!error) await audit(v.id, 'note', 'submissions', String(id));
  revalidatePath('/admin/inbox');
}

/** Record a payout for a partner, currency and month (finance staff). Never moves money by itself. */
export async function createPayout(fd: FormData) {
  const v = await requireStaff('finance');
  const ym = str(fd, 'month', 7), partnerId = str(fd, 'partner', 40), currency = str(fd, 'currency', 3);
  const { settlementFor } = await import('@/lib/commerce/settlement');
  const s = await settlementFor(ym);
  const line = s.lines.find((l) => l.partnerId === partnerId && l.currency === currency);
  if (!s.range || !line || line.payableMinor <= 0) return;
  if (s.payouts.some((p) => p.partner_id === partnerId && p.currency === currency && p.status !== 'held')) return; // already recorded
  const { data } = await db().from('payouts').insert({ partner_id: partnerId, period_start: s.range.start, period_end: s.range.end, currency, amount_minor: line.payableMinor, status: 'scheduled', is_test: line.isTest || !paymentsLive() }).select('id').single();
  if (data) await audit(v.id, 'payout_created', 'payouts', data.id, { month: ym, currency, amount_minor: line.payableMinor, bookings: line.references });
  revalidatePath('/admin/settlements');
}

/** Mark a recorded payout as paid or held (finance staff), after the transfer is made outside the site. */
export async function setPayoutStatus(fd: FormData) {
  const v = await requireStaff('finance');
  const id = str(fd, 'id', 40), status = str(fd, 'status', 10);
  if (!['paid', 'held', 'scheduled'].includes(status)) return;
  const { data } = await db().from('payouts').update({ status }).eq('id', id).select('partner_id, amount_minor, currency, period_start, partners(owner_id)').maybeSingle();
  if (!data) return;
  await audit(v.id, `payout_${status}`, 'payouts', id);
  if (status === 'paid') await notify((data.partners as unknown as { owner_id: string }).owner_id, 'partner', `Payout of ${(data.amount_minor / 100).toFixed(2)} ${data.currency} for ${data.period_start.slice(0, 7)} marked as paid`, '/partner/earnings');
  revalidatePath('/admin/settlements');
}
