import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { PortalShell, Panel } from '@/components/portal/ui';
import { applyAsPartner } from '@/app/partner/actions';
import { getMyPartner, KINDS, MARKETS } from '@/lib/partner';

export const metadata: Metadata = { title: 'Apply as a partner', robots: { index: false } };

export default async function ApplyPage() {
  const { partner } = await getMyPartner('/partners/apply');
  if (partner) redirect('/partner');
  return (
    <PortalShell eyebrow="For guides, lodges and operators" title={<>Apply as a <em className="text-ochre-700">partner</em></>}
      intro="Tell us who you are. After you apply, you’ll upload your licences and insurance in the partner portal. Nothing is shown to travellers until our team has verified you.">
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Panel>
          <ActionForm action={applyAsPartner} submit="Send application" event="partner_application_sent">
            <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <div><label htmlFor="pn" className={labelCls}>Business or trading name</label><input id="pn" name="name" required minLength={2} maxLength={120} autoComplete="organization" className={fieldCls} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="pk" className={labelCls}>What you offer</label><select id="pk" name="kind" required className={fieldCls}>{KINDS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
              <div><label htmlFor="pm" className={labelCls}>Where you’re based</label><select id="pm" name="market" required className={fieldCls}>{MARKETS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
              <div><label htmlFor="pb" className={labelCls}>Town or area</label><input id="pb" name="base_place" maxLength={120} className={fieldCls} /></div>
              <div><label htmlFor="pl" className={labelCls}>Tourism licence number</label><input id="pl" name="licence_number" maxLength={80} className={fieldCls} /></div>
              <div><label htmlFor="pw" className={labelCls}>Website (optional)</label><input id="pw" name="website" type="url" placeholder="https://" maxLength={300} className={fieldCls} /></div>
              <div><label htmlFor="pp" className={labelCls}>Phone or WhatsApp</label><input id="pp" name="phone" type="tel" maxLength={40} autoComplete="tel" className={fieldCls} /></div>
            </div>
            <div><label htmlFor="pbio" className={labelCls}>Introduce yourself to travellers</label><textarea id="pbio" name="bio" required minLength={40} maxLength={4000} rows={6} className={`${fieldCls} py-3`} /></div>
            <label className="flex min-h-11 items-start gap-3 text-[0.875rem] text-charcoal-900"><input type="checkbox" name="terms" required className="mt-0.5 h-5 w-5 accent-forest-900" />I confirm the details are true, that I hold the licences my work requires, and I agree to the <a href="/legal/partner-terms" target="_blank" className="link-underline font-medium text-forest-900">partner terms</a> (version 30 December 2026). I will be asked to accept the final version before any paid booking.</label>
          </ActionForm>
        </Panel>
        <Panel title="What happens next" id="next">
          <ol className="grid gap-4 text-[0.9375rem] text-charcoal-900">
            {['Upload your identity, business registration, tourism licence and insurance.', 'Our team checks each document and may ask for references or a video call.', 'Once verified, your profile and listings can go live, and travellers can book you.', 'Your commission terms and statements are always visible in your portal.'].map((t, i) => (
              <li key={i} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-900 text-[0.8125rem] font-semibold text-ivory-50">{i + 1}</span>{t}</li>
            ))}
          </ol>
        </Panel>
      </div>
    </PortalShell>
  );
}
