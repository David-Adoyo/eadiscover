'use server';
import { rateLimit } from '@/lib/guard';
import { storeSubmission, type Submission } from '@/lib/store';
import { alertTeam, link, sendLater } from '@/lib/email';
import { matchTrips } from '@/lib/trips';
import { categories } from '@/lib/data';
import { getViewer } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';

export type FormState = { status: 'idle' | 'ok' | 'error'; message?: string; fieldErrors?: Partial<Record<'email' | 'consent' | 'name', string>>; values?: { email?: string; name?: string } };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitForm(_prev: FormState, fd: FormData): Promise<FormState> {
  const kind = (fd.get('kind') as Submission['kind']) || 'interest';
  const topic = String(fd.get('topic') ?? '').slice(0, 120);
  const email = String(fd.get('email') ?? '').trim().slice(0, 200);
  const name = String(fd.get('name') ?? '').trim().slice(0, 80) || undefined;
  const message = String(fd.get('message') ?? '').trim().slice(0, 2000) || undefined;
  const consent = fd.get('consent') === 'on';
  const consentText = String(fd.get('consent_text') ?? '').slice(0, 300) || 'Email me about this.';
  if (fd.get('company')) return { status: 'ok', message: 'Thank you.' }; // honeypot
  if (!(await rateLimit('form', 20, 3600))) return { status: 'error', message: 'Too many messages from this connection. Please try again later.' };

  const fieldErrors: FormState['fieldErrors'] = {};
  if (!EMAIL.test(email)) fieldErrors.email = 'Enter an email address like name@example.com';
  if (!consent) fieldErrors.consent = 'Please confirm we may email you about this';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, values: { email, name } };

  const { stored } = await storeSubmission({ kind, topic, email, name, message, consent, consentText, at: new Date().toISOString() });
  if (!stored) return { status: 'error', message: 'We couldn’t save that just now. Please try again in a moment.', values: { email, name } };
  if (kind === 'enquiry') {
    alertTeam(`New message: ${topic}`, `From: ${name ?? '(no name)'} <${email}>\nTopic: ${topic}\n\n${message ?? '(no message)'}\n\nAll messages: ${link('/admin/inbox')}`, email);
    sendLater({ to: email, subject: 'We’ve got your message', heading: { kicker: 'Your message', title: 'Message', accent: 'received.' }, text: `${name ? `Hello ${name},` : 'Hello,'}\n\nThank you for writing to East Africa Discover. A person on our team will read your message and reply to this address.\n\nWhat you sent:\n${message ?? '(no message)'}\n\nNothing is booked and there is nothing to pay.` });
  } else if (kind === 'interest') {
    alertTeam(`Interest: ${topic}`, `${email} asked to hear when “${topic}” opens.\n\nAll sign-ups: ${link('/admin/inbox')}`);
  }
  return {
    status: 'ok',
    message: kind === 'newsletter' ? 'You’re on the list. The first letter arrives when we publish it — nothing before.' : kind === 'enquiry' ? 'Thank you — a person will read this and reply by email.' : 'Thank you — we’ll write to you when this opens. Nothing else.',
  };
}

export type PlanMatch = { slug: string; title: string; partner: string; route: string[]; days: number | null; currency: string; perPerson: number; total: number; pax: number; fit: 'within' | 'near' | 'unknown'; reasons: string[]; priceFor: string };
export type PlanState = { status: 'idle' | 'ok' | 'error'; message?: string; ref?: string; fieldErrors?: Partial<Record<'email' | 'consent' | 'name' | 'where' | 'phone', string>>; matches?: PlanMatch[] };
const MARKETS = ['kenya', 'tanzania', 'zanzibar', 'uganda', 'rwanda'];
const one = (fd: FormData, k: string, max = 80) => String(fd.get(k) ?? '').trim().slice(0, max);

/** Trip request from /plan. Stored as an enquiry with the trip details as a readable message. */
export async function submitPlan(_prev: PlanState, fd: FormData): Promise<PlanState> {
  if (fd.get('company')) return { status: 'ok', message: 'Thank you.' };
  if (!(await rateLimit('plan', 10, 3600))) return { status: 'error', message: 'Too many requests from this connection. Please try again later.' };
  const where = fd.getAll('where').map(String).filter((w) => MARKETS.includes(w));
  const interests = fd.getAll('interest').map((s) => String(s).slice(0, 40)).slice(0, 12);
  const email = one(fd, 'email', 200);
  const name = one(fd, 'name');
  const consent = fd.get('consent') === 'on';
  const fieldErrors: PlanState['fieldErrors'] = {};
  if (!name) fieldErrors.name = 'Tell us your name so we know who to reply to';
  if (!EMAIL.test(email)) fieldErrors.email = 'Enter an email address like name@example.com';
  if (!where.length && !fd.get('unsure')) fieldErrors.where = 'Choose at least one place, or tick “Not sure yet”';
  if (!consent) fieldErrors.consent = 'Please confirm we may email you about your trip';
  const contactBy = ['Email', 'WhatsApp', 'Phone call'].includes(one(fd, 'contact_by')) ? one(fd, 'contact_by') : 'Email';
  const phone = one(fd, 'phone', 40).replace(/[^\d+ ()-]/g, '');
  if (contactBy !== 'Email' && phone.replace(/\D/g, '').length < 7) fieldErrors.phone = `Add a number with country code so we can reach you by ${contactBy === 'WhatsApp' ? 'WhatsApp' : 'phone'}`;
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors };

  const lines = [
    `Where: ${where.length ? where.join(', ') : 'Not sure yet'}${one(fd, 'place') ? ` (from ${one(fd, 'place')})` : ''}`,
    `When: ${one(fd, 'month') || 'Flexible'} ${one(fd, 'year')}`.trim(),
    `Length: ${one(fd, 'length') || 'Not sure'}`,
    `Travellers: ${one(fd, 'adults') || '?'} adults, ${one(fd, 'children') || '0'} children`,
    `Interests: ${interests.join(', ') || 'None chosen'}`,
    `Budget per person: ${one(fd, 'budget') || 'Not given'}`,
    `Style: ${one(fd, 'style') || 'Not given'} · ${one(fd, 'privacy') || 'Private or group: either'}`,
    `Lives in: ${one(fd, 'residence') || 'Not given'}`,
    `Contact by: ${contactBy}${phone ? ` (${phone})` : ''}`,
    '',
    one(fd, 'message', 2000),
  ];
  // Planning with a specific verified partner (from their profile page).
  const partnerSlug = one(fd, 'partner', 80);
  if (/^[a-z0-9-]{2,80}$/.test(partnerSlug)) {
    const { data: pp } = await supabaseAdmin().from('partners').select('name').eq('slug', partnerSlug).eq('status', 'verified').maybeSingle();
    if (pp) lines.splice(1, 0, `Wants to plan with: ${pp.name} ${link('/experts/' + partnerSlug)}`);
  }
  // Suggest live trips that fit their budget, places, month, group and length.
  const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const mi = MONTHS_FULL.indexOf(one(fd, 'month'));
  const place = one(fd, 'place', 120);
  const matched = await matchTrips({
    markets: where, place: place || null, month: mi >= 0 ? mi + 1 : null, length: one(fd, 'length') || null,
    adults: Number(one(fd, 'adults')) || 2, children: Number(one(fd, 'children')) || 0, budget: one(fd, 'budget') || null,
    interests: categories.filter((c) => interests.includes(c.name)).map((c) => c.slug),
  }).catch(() => []);
  const matches: PlanMatch[] = matched.map((t) => ({ slug: t.slug, title: t.title, partner: t.partner, route: t.route, days: t.days, currency: t.currency, perPerson: t.match.perPerson, total: t.match.total, pax: t.match.pax, fit: t.match.fit, reasons: t.match.reasons, priceFor: t.match.priceFor }));
  if (matches.length) lines.push('', `Suggested trips: ${matches.map((m) => `${m.title} (${m.fit === 'within' ? 'within budget' : m.fit === 'near' ? 'a little over' : 'no budget given'}) ${link('/listings/' + m.slug)}`).join('; ')}`);
  const { stored, ref, duplicate } = await storeSubmission({
    kind: 'enquiry', topic: `plan:${where.join('+') || 'unsure'}`, email, name, message: lines.join('\n').trim(), consent,
    consentText: one(fd, 'consent_text', 300) || 'Email me about my trip.', at: new Date().toISOString(),
    userId: (await getViewer().catch(() => null))?.id ?? null,
  });
  if (!stored) return { status: 'error', message: 'We couldn’t send that just now. Please try again in a moment.' };
  const refLine = ref ? ` Your reference is ${ref}.` : '';
  if (duplicate) return { status: 'ok', ref, matches, message: `We already have this request, ${name}.${refLine} A person will reply by email.` };
  const summary = lines.join('\n').trim();
  alertTeam(`Trip request ${ref ?? ''} from ${name}`.replace('  ', ' '), `From: ${name} <${email}>\n\n${summary}\n\nAll requests: ${link('/admin/inbox')}`, email);
  sendLater({ to: email, subject: ref ? `Your trip request ${ref}` : 'Your trip request', heading: { kicker: 'Trip request', title: 'Your journey', accent: 'begins.' }, text: `Hello ${name},\n\nThank you for planning with East Africa Discover. A person on our team will read your request and reply to this address. Nothing is booked until you decide.${ref ? `\n\nYour reference: ${ref}. Quote it if you write to us.` : ''}\n\nWhat you asked for:\n${summary}` });
  return { status: 'ok', ref, matches, message: `Thank you, ${name}.${refLine} A person will read your request and reply by email. Nothing is booked until you decide.` };
}
