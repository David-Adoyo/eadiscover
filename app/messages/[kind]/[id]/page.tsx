import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireViewer } from '@/lib/auth';
import { firstName, listMessages, loadThread } from '@/lib/messages';
import { redactContacts } from '@/lib/contactGuard';
import { PortalShell, Panel, Pill, fmtDate } from '@/components/portal/ui';
import { Composer } from '@/components/messages/Composer';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

const time = (d: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' }).format(new Date(d));

export default async function ThreadPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const v = await requireViewer(`/messages/${kind}/${id}`);
  const t = await loadThread(kind, id, v);
  if (!t) notFound();
  const { messages, unavailable } = await listMessages(t, v.id);
  const traveller = firstName(t.travellerName);
  const name = (r: string) => (r === 'traveller' ? traveller : r === 'partner' ? t.partnerName : 'East Africa Discover');
  const other = t.role === 'traveller' ? t.partnerName : t.role === 'partner' ? traveller : `${traveller} and ${t.partnerName}`;
  const closed = ['declined', 'cancelled', 'expired', 'refunded'].includes(t.status) || t.status === 'closed';
  const all = [
    ...(t.opening ? [{ id: 'opening', sender_role: 'traveller', body: t.opening, created_at: t.created_at, mine: t.role === 'traveller' }] : []),
    ...messages,
  ];
  return (
    <PortalShell eyebrow={t.kind === 'booking' ? `Booking ${t.ref}` : 'Enquiry'} title={t.title}
      intro={<span className="flex flex-wrap items-center gap-3"><Pill s={t.status} /><span>Conversation with {other}</span></span>}>
      <p className="rounded-[var(--radius-card)] border border-ochre-500/40 bg-ochre-100 p-4 text-[0.9375rem] text-forest-900">
        <strong>Kept on East Africa Discover.</strong> To protect travellers and partners, every message, booking and payment stays here. Phone numbers, emails, links and social handles can’t be shared, and asking to pay or talk elsewhere breaks our <Link href="/legal/house-rules#keep-it-here" className="link-underline">community rules</Link>. Need help? <Link href="/contact" className="link-underline">Contact our team</Link>.
      </p>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_20rem]">
        <Panel title="Messages" id="thread">
          {unavailable ? <p className="text-stone-600">Messaging is being switched on. Please check back shortly.</p> : (
            <>
              <ol className="grid gap-4" aria-label="Conversation">
                {all.length === 0 && <li className="text-stone-600">No messages yet. Say hello and ask anything about the trip.</li>}
                {all.map((m) => (
                  <li key={m.id} className={`max-w-[85%] rounded-[var(--radius-card)] p-4 ${m.mine ? 'justify-self-end bg-ochre-100' : m.sender_role === 'team' ? 'bg-forest-100' : 'bg-paper'}`}>
                    <p className="text-[0.8125rem] font-semibold text-stone-600">{m.mine ? 'You' : name(m.sender_role)} · <time dateTime={m.created_at}>{time(m.created_at)}</time></p>
                    <p className="mt-1 whitespace-pre-line break-words text-charcoal-900">{redactContacts(m.body)}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6 border-t border-forest-900/10 pt-6">
                {closed && t.role !== 'team' ? <p className="text-stone-600">This {t.kind} is closed, so the conversation is closed too. <Link href="/contact" className="link-underline">Contact us</Link> if you need anything.</p>
                  : <Composer kind={t.kind} id={t.id} to={t.role === 'team' ? 'both parties' : other} />}
              </div>
            </>
          )}
        </Panel>
        <Panel title="Details" id="details">
          <dl className="grid gap-3 text-[0.9375rem]">
            <div><dt className="text-[0.8125rem] font-semibold text-stone-600">{t.kind === 'booking' ? 'Booked' : 'Sent'}</dt><dd className="mt-1">{fmtDate(t.created_at)}</dd></div>
            <div><dt className="text-[0.8125rem] font-semibold text-stone-600">Traveller</dt><dd className="mt-1">{traveller}</dd></div>
            <div><dt className="text-[0.8125rem] font-semibold text-stone-600">Partner</dt><dd className="mt-1">{t.partnerName}</dd></div>
          </dl>
          <div className="mt-6 grid gap-2">
            {t.kind === 'booking' && t.role === 'traveller' && <Link href={`/account/bookings/${t.ref}`} className="link-underline text-forest-900">Booking details</Link>}
            {t.kind === 'booking' && t.role === 'partner' && <Link href="/partner/bookings" className="link-underline text-forest-900">All bookings</Link>}
            {t.listingSlug && <Link href={`/listings/${t.listingSlug}`} className="link-underline text-forest-900">View the listing</Link>}
            {t.kind === 'enquiry' && t.role === 'traveller' && t.listingSlug && <Link href={`/listings/${t.listingSlug}#book`} className="link-underline text-forest-900">Book this trip</Link>}
            <Link href="/messages" className="link-underline text-forest-900">All messages</Link>
          </div>
        </Panel>
      </div>
    </PortalShell>
  );
}
