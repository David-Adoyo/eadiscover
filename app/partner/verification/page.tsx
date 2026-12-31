import { expiringChecks } from '@/lib/partnerExpiry';
import type { Metadata } from 'next';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel, Pill, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { submitForReview, uploadEvidence } from '../actions';
import { partnerNav } from '../nav';
import { byCheck, CHECK_LABELS, requirePartner } from '@/lib/partner';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Verification', robots: { index: false } };

export default async function Verification({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { partner } = await requirePartner();
  const sp = await searchParams;
  const sb = await supabaseServer();
  const { data: checks } = await sb.from('partner_checks').select('id, check_type, status, evidence_path, note, decided_at').eq('partner_id', partner.id).order('created_at');
  const list = (checks ?? []).sort(byCheck);
  const missing = list.filter((c) => !c.evidence_path && !['passed', 'waived'].includes(c.status) && !['references', 'site_visit'].includes(c.check_type));
  const canSubmit = ['applied', 'changes_requested', 'expired'].includes(partner.status);
  const soon = await expiringChecks(partner.id).catch(() => []);
  return (
    <PortalShell eyebrow="Partner portal" title="Verification" nav={partnerNav} active="/partner/verification"
      intro="Documents are stored privately and only our verification team can open them. We never show them to travellers.">
      {sp.sent && <p role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">Sent for review. We’ll email you when there’s news.</p>}
      {partner.review_note && <p className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900"><strong>Note from our team:</strong> {partner.review_note}</p>}
      {soon.length > 0 && (
        <div role="status" className="rounded-[var(--radius-card)] bg-ochre-100 p-4 text-forest-900">
          <strong>Renewal needed:</strong>{' '}{soon.map((c) => `${c.checkType.replace(/_/g, ' ')} ${c.expired ? 'expired' : 'expires'} on ${fmtDate(c.expiresOn)}`).join('; ')}. Upload the renewed document below{partner.status === 'expired' ? ', then send your profile for review' : ''}.
        </div>
      )}
      <Panel title="Checks" id="checks" aside={<Pill s={partner.status} />}>
        <ul className="divide-y divide-forest-900/10">
          {list.map((c) => (
            <li key={c.id} className="grid gap-3 py-4 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="font-semibold text-forest-900">{CHECK_LABELS[c.check_type]}</p>
                <p className="text-[0.875rem] text-stone-600">{c.evidence_path ? 'Document uploaded' : c.check_type === 'references' ? 'We’ll ask you for two contacts by email' : c.check_type === 'site_visit' ? 'Arranged by our team' : 'No document yet'}{c.decided_at ? ` · decided ${fmtDate(c.decided_at)}` : ''}</p>
                {c.note && <p className="mt-1 text-[0.875rem] text-forest-900">{c.note}</p>}
              </div>
              <Pill s={c.status} />
            </li>
          ))}
        </ul>
      </Panel>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        <Panel title="Upload a document" id="up">
          <ActionForm action={uploadEvidence} submit="Upload" resetOnOk>
            <div><label htmlFor="ct" className={labelCls}>Which check</label><select id="ct" name="check_type" className={fieldCls}>{list.filter((c) => c.status !== 'passed').map((c) => <option key={c.id} value={c.check_type}>{CHECK_LABELS[c.check_type]}</option>)}</select></div>
            <div><label htmlFor="ef" className={labelCls}>File (PDF or image, up to 4 MB)</label><input id="ef" name="file" type="file" required accept="application/pdf,image/jpeg,image/png,image/webp" className={`${fieldCls} py-2.5`} /></div>
          </ActionForm>
        </Panel>
        <Panel title="Send for review" id="send">
          {canSubmit ? (
            <>
              <p className="text-charcoal-900">{missing.length ? `Still to upload: ${missing.map((m) => CHECK_LABELS[m.check_type]).join(', ')}. You can send now and add the rest later, but we can only verify you once everything is in.` : 'Everything is uploaded. Send your profile to our team.'}</p>
              <form action={submitForReview} className="mt-5"><Button type="submit">Send for review</Button></form>
            </>
          ) : <p className="text-charcoal-900">{partner.status === 'verified' ? `Verified on ${fmtDate(partner.verified_at)}.` : 'Your profile is with our team.'}</p>}
        </Panel>
      </div>
    </PortalShell>
  );
}
