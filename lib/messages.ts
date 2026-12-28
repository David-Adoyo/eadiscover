import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { emailUser, link } from '@/lib/email';
import { notify } from '@/lib/guard';
import { isStaff, type Viewer } from '@/lib/auth';

export type ThreadKind = 'booking' | 'enquiry';
export type Role = 'traveller' | 'partner' | 'team';
export type Thread = {
  kind: ThreadKind; id: string; role: Role; title: string; ref: string | null; status: string; created_at: string;
  travellerId: string | null; travellerName: string; partnerOwnerId: string | null; partnerName: string;
  opening: string | null; listingSlug: string | null; bookingRef: string | null;
};
export type Message = { id: string; sender_role: Role; body: string; created_at: string; read_at: string | null; mine: boolean };

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);
/** First name only: enough to be polite, not enough to look someone up. */
export const firstName = (n: string | null | undefined) => (n ?? '').trim().split(/\s+/)[0] || 'Traveller';

/** Load a booking or enquiry thread if the viewer is one of its parties (or staff); otherwise null. */
export async function loadThread(kind: string, id: string, v: Viewer): Promise<Thread | null> {
  if ((kind !== 'booking' && kind !== 'enquiry') || !isId(id)) return null;
  const db = supabaseAdmin();
  let t: Omit<Thread, 'role'> | null = null;
  if (kind === 'booking') {
    const { data: b } = await db.from('bookings').select('id, reference, listing_title, listing_id, status, message, created_at, traveller_id, traveller_name, partners(name, owner_id), listings(slug)').eq('id', id).maybeSingle();
    if (!b) return null;
    const p = b.partners as unknown as { name: string; owner_id: string } | null, l = b.listings as unknown as { slug: string } | null;
    t = { kind, id: b.id, title: b.listing_title, ref: b.reference, status: b.status, created_at: b.created_at, travellerId: b.traveller_id, travellerName: b.traveller_name, partnerOwnerId: p?.owner_id ?? null, partnerName: p?.name ?? 'The partner', opening: b.message, listingSlug: l?.slug ?? null, bookingRef: b.reference };
  } else {
    const { data: e } = await db.from('enquiries').select('id, name, message, status, created_at, user_id, partners(name, owner_id), listings(title, slug)').eq('id', id).maybeSingle();
    if (!e) return null;
    const p = e.partners as unknown as { name: string; owner_id: string } | null, l = e.listings as unknown as { title: string; slug: string } | null;
    t = { kind, id: e.id, title: l?.title ?? 'Your enquiry', ref: null, status: e.status, created_at: e.created_at, travellerId: e.user_id, travellerName: e.name ?? 'Traveller', partnerOwnerId: p?.owner_id ?? null, partnerName: p?.name ?? 'The partner', opening: e.message, listingSlug: l?.slug ?? null, bookingRef: null };
  }
  const role: Role | null = t.travellerId === v.id ? 'traveller' : t.partnerOwnerId === v.id ? 'partner' : isStaff(v) ? 'team' : null;
  return role ? { ...t, role } : null;
}

/** Messages in a thread, oldest first. `unavailable` means the messages table hasn't been created yet. */
export async function listMessages(t: Thread, viewerId: string): Promise<{ messages: Message[]; unavailable: boolean }> {
  const db = supabaseAdmin();
  const { data, error } = await db.from('messages').select('id, sender_id, sender_role, body, created_at, read_at').eq(t.kind === 'booking' ? 'booking_id' : 'enquiry_id', t.id).order('created_at').limit(500);
  if (error) return { messages: [], unavailable: true };
  // Mark the other side's messages as read.
  const unread = (data ?? []).filter((m) => m.sender_id !== viewerId && !m.read_at && m.sender_role !== t.role).map((m) => m.id);
  if (unread.length && t.role !== 'team') await db.from('messages').update({ read_at: new Date().toISOString() }).in('id', unread);
  return { messages: (data ?? []).map((m) => ({ id: m.id, sender_role: m.sender_role as Role, body: m.body, created_at: m.created_at, read_at: m.read_at, mine: m.sender_id === viewerId })), unavailable: false };
}

export async function addMessage(t: Thread, senderId: string, body: string): Promise<{ ok: true } | { error: string }> {
  const db = supabaseAdmin();
  const { error } = await db.from('messages').insert({ [t.kind === 'booking' ? 'booking_id' : 'enquiry_id']: t.id, sender_id: senderId, sender_role: t.role, body });
  if (error) return { error: error.code === '23514' ? 'Contact details can’t be shared here. All contact stays on East Africa Discover.' : 'We couldn’t send that message. Please try again.' };
  if (t.kind === 'enquiry' && t.role === 'partner' && t.status === 'new') await db.from('enquiries').update({ status: 'in_progress' }).eq('id', t.id);
  // Tell the other side there's a message waiting. The email never carries the text, so the reply happens here.
  const to = t.role === 'traveller' ? t.partnerOwnerId : t.travellerId;
  const from = t.role === 'traveller' ? firstName(t.travellerName) : t.role === 'partner' ? t.partnerName : 'East Africa Discover';
  const href = `/messages/${t.kind}/${t.id}`;
  if (to) {
    await notify(to, 'message', `New message from ${from} about ${t.title}`, href);
    emailUser(to, `New message about ${t.title}`, `${from} has sent you a message about “${t.title}”${t.ref ? ` (${t.ref})` : ''}.\n\nRead and reply on East Africa Discover:\n${link(href)}\n\nFor everyone’s protection, all messages, bookings and payments stay on East Africa Discover. Please don’t reply to this email.`, { kicker: 'New message', title: 'You have', accent: 'a message.' });
  }
  return { ok: true };
}

export async function notifyPartnerOfEnquiry(partnerId: string, enquiryId: string) {
  const { data: p } = await supabaseAdmin().from('partners').select('owner_id').eq('id', partnerId).maybeSingle();
  if (!p) return;
  const href = `/messages/enquiry/${enquiryId}`;
  await notify(p.owner_id, 'enquiry', 'New enquiry from a traveller', href);
  emailUser(p.owner_id, 'New enquiry from a traveller', `A traveller has sent you an enquiry.\n\nRead and reply on East Africa Discover:\n${link(href)}\n\nPlease reply within two working days. All messages, bookings and payments stay on East Africa Discover.`, { kicker: 'New enquiry', title: 'A traveller', accent: 'is asking.' });
}

export type ThreadSummary = { kind: ThreadKind; id: string; title: string; who: string; as: Role; ref: string | null; status: string; last: string; unread: number };

/** Every thread the viewer is part of, as traveller or as partner, newest activity first. */
export async function listThreads(v: Viewer): Promise<ThreadSummary[]> {
  const db = supabaseAdmin();
  const { data: mine } = await db.from('partners').select('id').eq('owner_id', v.id).is('deleted_at', null);
  const pids = (mine ?? []).map((p) => p.id);
  const or = (col: string) => pids.length ? `${col}.eq.${v.id},partner_id.in.(${pids.join(',')})` : `${col}.eq.${v.id}`;
  const [{ data: bookings }, { data: enquiries }] = await Promise.all([
    db.from('bookings').select('id, reference, listing_title, status, created_at, traveller_id, traveller_name, partner_id, partners(name)').or(or('traveller_id')).order('created_at', { ascending: false }).limit(200),
    db.from('enquiries').select('id, name, status, created_at, user_id, partner_id, partners(name), listings(title)').not('partner_id', 'is', null).or(or('user_id')).order('created_at', { ascending: false }).limit(200),
  ]);
  const ids = [...(bookings ?? []).map((b) => b.id), ...(enquiries ?? []).map((e) => e.id)];
  const { data: msgs } = ids.length ? await db.from('messages').select('booking_id, enquiry_id, sender_id, read_at, created_at').or(`booking_id.in.(${(bookings ?? []).map((b) => b.id).join(',') || '00000000-0000-0000-0000-000000000000'}),enquiry_id.in.(${(enquiries ?? []).map((e) => e.id).join(',') || '00000000-0000-0000-0000-000000000000'})`).order('created_at') : { data: [] };
  const stat = new Map<string, { last: string; unread: number }>();
  for (const m of msgs ?? []) {
    const k = (m.booking_id ?? m.enquiry_id) as string, s = stat.get(k) ?? { last: '', unread: 0 };
    s.last = m.created_at; if (m.sender_id !== v.id && !m.read_at) s.unread++;
    stat.set(k, s);
  }
  const out: ThreadSummary[] = [
    ...(bookings ?? []).map((b) => {
      const as: Role = b.traveller_id === v.id ? 'traveller' : 'partner';
      return { kind: 'booking' as const, id: b.id, title: b.listing_title, ref: b.reference, status: b.status, as, who: as === 'traveller' ? ((b.partners as unknown as { name: string } | null)?.name ?? 'Partner') : firstName(b.traveller_name), last: stat.get(b.id)?.last || b.created_at, unread: stat.get(b.id)?.unread ?? 0 };
    }),
    ...(enquiries ?? []).map((e) => {
      const as: Role = e.user_id === v.id ? 'traveller' : 'partner';
      return { kind: 'enquiry' as const, id: e.id, title: (e.listings as unknown as { title: string } | null)?.title ?? 'Enquiry', ref: null, status: e.status, as, who: as === 'traveller' ? ((e.partners as unknown as { name: string } | null)?.name ?? 'Partner') : firstName(e.name), last: stat.get(e.id)?.last || e.created_at, unread: stat.get(e.id)?.unread ?? 0 };
    }),
  ];
  return out.sort((a, b) => b.last.localeCompare(a.last));
}
