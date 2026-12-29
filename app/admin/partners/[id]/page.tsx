import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Pill, fmtDate } from '@/components/portal/ui';
import { Button } from '@/components/ui/Button';
import { fieldCls } from '@/components/account/fields';
import { PartnerStatusForm } from '@/components/admin/StatusForm';
import { byCheck, CHECK_LABELS, KINDS, MARKETS } from '@/lib/partner';
import { decideCheck } from '../../actions';
import { adminNav } from '../../nav';

export const metadata: Metadata = { title: 'Partner · Admin', robots: { index: false } };

export default async function AdminPartner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireStaff('partners');
  const db = supabaseAdmin();
  const { data: p } = await db.from('partners').select('*').eq('id', id).maybeSingle();
  if (!p) notFound();
  const [{ data: checks }, { data: owner }, { data: listings }] = await Promise.all([
    db.from('partner_checks').select('*').eq('partner_id', id).order('created_at'),
    db.auth.admin.getUserById(p.owner_id),
    db.from('listings').select('id, title, status').eq('partner_id', id).is('deleted_at', null),
  ]);
  return (
    <PortalShell eyebrow="Admin · Partner" title={p.name} nav={adminNav} active="/admin/partners"
      intro={<span className="flex flex-wrap items-center gap-3"><Pill s={p.status} />{KINDS.find(([k]) => k === p.kind)?.[1]} · {MARKETS.find(([k]) => k === p.market)?.[1]}{p.founding_partner_until ? ` · founding until ${p.founding_partner_until}` : ''}</span>}>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_24rem]">
        <Panel title="Checks" id="ck">
          <ul className="divide-y divide-forest-900/10">{(checks ?? []).sort(byCheck).map((c) => (
            <li key={c.id} className="grid gap-3 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="font-semibold text-forest-900">{CHECK_LABELS[c.check_type]}</p>
                  <p className="text-[0.8125rem] text-stone-600">{c.evidence_path ? <a href={`/admin/evidence?path=${encodeURIComponent(c.evidence_path)}`} target="_blank" rel="noopener" className="link-underline text-forest-900">Open document</a> : 'No document'}{c.decided_at ? ` · decided ${fmtDate(c.decided_at)}` : ''}</p></div>
                <Pill s={c.status} />
              </div>
              <form action={decideCheck} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={c.id} /><input type="hidden" name="partner_id" value={p.id} />
                <label className="sr-only" htmlFor={`n-${c.id}`}>Note for {CHECK_LABELS[c.check_type]}</label>
                <input id={`n-${c.id}`} name="note" placeholder="Note (optional)" defaultValue={c.note ?? ''} className={`${fieldCls} mt-0 max-w-xs flex-1`} />
                <label className="sr-only" htmlFor={`e-${c.id}`}>Expires on</label>
                <input id={`e-${c.id}`} name="expires_on" type="date" defaultValue={c.expires_on ?? ''} className={`${fieldCls} mt-0 w-auto`} />
                {[['passed', 'Pass'], ['failed', 'Fail'], ['waived', 'Waive']].map(([s, l]) => <Button key={s} type="submit" name="status" value={s} variant={s === 'passed' ? 'primary' : 'sand'} className="min-h-11 px-4">{l}</Button>)}
              </form>
            </li>))}</ul>
        </Panel>
        <div className="grid min-w-0 content-start gap-4">
          <Panel title="Decision" id="dc"><PartnerStatusForm id={p.id} current={p.status} founding={!!p.founding_partner_until} /></Panel>
          <Panel title="Details" id="dt">
            <dl className="grid gap-3 text-[0.9375rem]">
              {[['Account email', owner.user?.email ?? '—'], ['Phone', p.phone ?? '—'], ['Licence number', p.licence_number ?? '—'], ['Website', p.website ?? '—'], ['Base', p.base_place ?? '—'], ['Applied', fmtDate(p.created_at)], ['Terms accepted', p.terms_version ? `${p.terms_version}, ${fmtDate(p.terms_accepted_at)}` : '—'], ['Listings', String(listings?.length ?? 0)]].map(([k, v]) => <div key={k}><dt className="text-[0.8125rem] font-semibold text-stone-600">{k}</dt><dd className="break-words">{v}</dd></div>)}
            </dl>
            {p.bio && <p className="mt-4 whitespace-pre-line text-[0.9375rem]">{p.bio}</p>}
          </Panel>
        </div>
      </div>
    </PortalShell>
  );
}
