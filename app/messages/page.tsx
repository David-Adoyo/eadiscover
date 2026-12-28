import type { Metadata } from 'next';
import Link from 'next/link';
import { requireViewer } from '@/lib/auth';
import { listThreads } from '@/lib/messages';
import { PortalShell, Panel, Pill, Empty, fmtDate } from '@/components/portal/ui';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

export default async function Inbox() {
  const v = await requireViewer('/messages');
  const threads = await listThreads(v);
  const asPartner = threads.filter((t) => t.as === 'partner'), asTraveller = threads.filter((t) => t.as === 'traveller');
  const List = ({ items }: { items: typeof threads }) => (
    <ul className="divide-y divide-forest-900/10">
      {items.map((t) => (
        <li key={t.kind + t.id}>
          <Link href={`/messages/${t.kind}/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-paper/60">
            <span className="min-w-0">
              <span className="block font-semibold text-forest-900">{t.title}{t.unread > 0 && <span className="ml-2 rounded-full bg-ochre-500 px-2 py-0.5 text-[0.75rem] font-semibold text-[var(--ink)]">{t.unread} new</span>}</span>
              <span className="block text-[0.8125rem] text-stone-600">{t.kind === 'booking' ? `Booking ${t.ref}` : 'Enquiry'} · with {t.who} · {fmtDate(t.last)}</span>
            </span>
            <Pill s={t.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <PortalShell eyebrow="Your account" title="Messages" intro="Every conversation about your trips and enquiries, kept safely in one place. All contact between travellers and partners happens here.">
      {asTraveller.length > 0 && <Panel title="Your trips and enquiries" id="mine"><List items={asTraveller} /></Panel>}
      {asPartner.length > 0 && <Panel title="From travellers" id="partner"><List items={asPartner} /></Panel>}
      {threads.length === 0 && <Panel><Empty>No conversations yet. When you enquire about or book a trip, your messages with the partner appear here.</Empty></Panel>}
    </PortalShell>
  );
}
